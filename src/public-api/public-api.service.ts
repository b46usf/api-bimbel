import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma.service';
import {
  CheckoutConfirmDto,
  CheckoutQuoteDto,
  CohortsQueryDto,
  CreatePublicEventDto,
  ExperimentsQueryDto,
  FaqQueryDto,
  LandingContentQueryDto,
  LandingQueryDto,
  PlanPricesQueryDto,
  PlansQueryDto,
  TestimonialsQueryDto,
  ValidatePromotionDto,
} from './dto/public-api.dto';

type PromotionValidationContext = {
  code: string;
  planId?: string;
  branchId?: string;
  level?: string;
  deliveryMode?: string;
  billingPeriodMonths?: number;
  userId?: string;
  currency?: string;
  subtotalCents?: number;
  now: Date;
};

type PromotionRuleResult = {
  rule_type: string;
  matched: boolean;
  detail: string;
};

type PromotionEvaluationResult = {
  valid: boolean;
  reason: string | null;
  promotion: any | null;
  discount_cents: number | null;
  applied_rules: PromotionRuleResult[];
};

@Injectable()
export class PublicApiService {
  constructor(private readonly prisma: PrismaService, private readonly jwtService: JwtService) {}

  async getLanding(query: LandingQueryDto) {
    const [content, plans, testimonials, stats, faq, experiments] = await Promise.all([
      this.getLandingContent({}),
      this.getPlans({
        level: query.level,
        delivery_mode: query.delivery_mode,
        branch_code: query.branch_code,
        currency: query.currency,
        billing_period_months: query.billing_period_months,
        include_prices: true,
      }),
      this.getTestimonials({
        level: query.level,
        delivery_mode: query.delivery_mode,
        limit: 6,
      }),
      this.getStats(),
      this.getFaq({
        level: query.level,
        delivery_mode: query.delivery_mode,
        limit: 10,
      }),
      this.getExperiments({
        session_id: query.session_id,
        user_id: query.user_id,
      }),
    ]);

    return {
      generated_at: new Date().toISOString(),
      content,
      plans,
      testimonials,
      stats,
      faq,
      experiments,
    };
  }

  async getPlans(query: PlansQueryDto) {
    const branchId = await this.resolveBranchId(query.branch_code);
    const asOf = new Date();
    const plans = await this.prisma.plan.findMany({
      where: {
        isActive: true,
        ...(query.level ? { level: query.level } : {}),
      },
      orderBy: [{ name: 'asc' }],
    });

    if (plans.length === 0) {
      return { items: [], count: 0 };
    }

    const prices = await this.prisma.planPrice.findMany({
      where: {
        planId: { in: plans.map((plan) => plan.id) },
        ...this.buildPlanPriceWhere({
          asOf,
          branchId,
          deliveryMode: query.delivery_mode,
          billingPeriodMonths: query.billing_period_months,
          currency: query.currency,
          includeBranchFallback: true,
          includeAllBranchesWhenNoBranch: false,
        }),
      },
      include: {
        branch: {
          select: { id: true, code: true, name: true, city: true },
        },
      },
      orderBy: [{ priceCents: 'asc' }, { billingPeriodMonths: 'asc' }],
    });

    const byPlanId = new Map<string, any[]>();
    for (const price of prices) {
      const existing = byPlanId.get(price.planId) ?? [];
      existing.push(price);
      byPlanId.set(price.planId, existing);
    }

    const includePrices = query.include_prices !== false;
    const items = plans.map((plan) => {
      const planPrices = byPlanId.get(plan.id) ?? [];
      return this.mapPlan(plan, planPrices, includePrices);
    });

    return { items, count: items.length };
  }

  async getPlanByCode(planCode: string, query: PlanPricesQueryDto) {
    const branchId = await this.resolveBranchId(query.branch_code);
    const plan = await this.findPlanByCode(planCode, true);
    const asOf = query.on_date ? new Date(query.on_date) : new Date();
    const prices = await this.prisma.planPrice.findMany({
      where: {
        planId: plan.id,
        ...this.buildPlanPriceWhere({
          asOf,
          branchId,
          deliveryMode: query.delivery_mode,
          billingPeriodMonths: query.billing_period_months,
          currency: query.currency,
          includeBranchFallback: true,
          includeAllBranchesWhenNoBranch: false,
        }),
      },
      include: {
        branch: {
          select: { id: true, code: true, name: true, city: true },
        },
      },
      orderBy: [{ priceCents: 'asc' }, { billingPeriodMonths: 'asc' }],
    });

    return { item: this.mapPlan(plan, prices, true) };
  }

  async getPlanPrices(planCode: string, query: PlanPricesQueryDto) {
    const branchId = await this.resolveBranchId(query.branch_code);
    const plan = await this.findPlanByCode(planCode, true);
    const asOf = query.on_date ? new Date(query.on_date) : new Date();
    const prices = await this.prisma.planPrice.findMany({
      where: {
        planId: plan.id,
        ...this.buildPlanPriceWhere({
          asOf,
          branchId,
          deliveryMode: query.delivery_mode,
          billingPeriodMonths: query.billing_period_months,
          currency: query.currency,
          includeBranchFallback: true,
          includeAllBranchesWhenNoBranch: true,
        }),
      },
      include: {
        branch: {
          select: { id: true, code: true, name: true, city: true },
        },
      },
      orderBy: [{ priceCents: 'asc' }, { billingPeriodMonths: 'asc' }],
    });

    return {
      plan_code: plan.code,
      items: prices.map((price) => this.mapPlanPrice(price)),
      count: prices.length,
    };
  }

  async buildCheckoutQuote(dto: CheckoutQuoteDto) {
    const now = new Date();
    const branchId = await this.resolveBranchId(dto.branch_code);
    const plan = await this.findPlanByCode(dto.plan_code, true);
    const currency = this.normalizeCurrency(dto.currency);
    const seats = dto.seats ?? 1;

    const planPrice = await this.findBestPlanPrice({
      planId: plan.id,
      branchId,
      deliveryMode: dto.delivery_mode,
      billingPeriodMonths: dto.billing_period_months,
      currency,
      now,
    });

    if (!planPrice) {
      throw new BadRequestException('plan_price_not_available');
    }

    const planSubtotal = planPrice.priceCents * seats;
    const addonLines: any[] = [];
    let addonSubtotal = 0;
    for (const addonRequest of dto.addons ?? []) {
      const addon = await this.findAddonByCode(addonRequest.addon_code);
      const quantity = addonRequest.quantity ?? 1;
      const addonPrice = await this.findBestAddonPrice({
        addonId: addon.id,
        branchId,
        deliveryMode: dto.delivery_mode,
        billingPeriodMonths: dto.billing_period_months,
        currency,
        now,
      });

      if (!addonPrice) {
        throw new BadRequestException(`addon_price_not_available:${addon.code}`);
      }

      const lineTotal = addonPrice.priceCents * quantity;
      addonSubtotal += lineTotal;
      addonLines.push({
        addon_code: addon.code,
        addon_name: addon.name,
        type: addon.type,
        quantity,
        unit_price_cents: addonPrice.priceCents,
        total_price_cents: lineTotal,
        price_id: addonPrice.id,
        branch_code: addonPrice.branch?.code ?? null,
        delivery_mode: addonPrice.deliveryMode,
        billing_period_months: addonPrice.billingPeriodMonths,
        is_one_time: addonPrice.isOneTime,
      });
    }

    const subtotalCents = planSubtotal + addonSubtotal;
    let discountCents = 0;
    let promotion: Record<string, unknown> | null = null;
    if (dto.promotion_code) {
      const evaluation = await this.evaluatePromotion({
        code: dto.promotion_code,
        planId: plan.id,
        branchId,
        level: dto.level ?? plan.level ?? undefined,
        deliveryMode: dto.delivery_mode,
        billingPeriodMonths: dto.billing_period_months,
        userId: dto.user_id,
        currency,
        subtotalCents,
        now,
      });
      if (evaluation.valid && typeof evaluation.discount_cents === 'number') {
        discountCents = evaluation.discount_cents;
      }
      promotion = {
        code: dto.promotion_code,
        valid: evaluation.valid,
        reason: evaluation.reason,
        discount_cents: evaluation.discount_cents ?? 0,
        applied_rules: evaluation.applied_rules,
        promotion: evaluation.promotion ? this.mapPromotion(evaluation.promotion) : null,
      };
    }

    const totalCents = Math.max(0, subtotalCents - discountCents);
    return {
      currency,
      seats,
      billing_period_months: dto.billing_period_months,
      delivery_mode: dto.delivery_mode,
      subtotal_cents: subtotalCents,
      discount_cents: discountCents,
      total_cents: totalCents,
      plan: {
        plan_code: plan.code,
        plan_name: plan.name,
        level: plan.level,
        price_id: planPrice.id,
        unit_price_cents: planPrice.priceCents,
        seat_included: planPrice.seatIncluded,
        branch_code: planPrice.branch?.code ?? null,
      },
      addons: addonLines,
      promotion,
      computed_at: now.toISOString(),
    };
  }

  async confirmCheckout(dto: CheckoutConfirmDto) {
    const customer = await this.findOrCreateCheckoutUser(dto.customer, 2);
    const student =
      this.hasCheckoutContact(dto.student) || dto.student?.password
        ? await this.findOrCreateCheckoutUser(dto.student, 1)
        : customer;

    if (customer.id !== student.id) {
      await this.prisma.parentStudent.upsert({
        where: {
          parentUserId_studentUserId: {
            parentUserId: customer.id,
            studentUserId: student.id,
          },
        },
        create: {
          parentUserId: customer.id,
          studentUserId: student.id,
          relation: 'parent',
        },
        update: { relation: 'parent' },
      });
    }

    const quote = await this.buildCheckoutQuote({
      ...dto,
      user_id: customer.id,
    });

    const branchId = await this.resolveBranchId(dto.branch_code);
    const plan = await this.findPlanByCode(dto.plan_code, true);
    const now = new Date();
    const endsAt = this.addMonths(now, dto.billing_period_months);
    const promotion = this.asRecord(quote.promotion);
    const promotionRecord = this.asRecord(promotion.promotion);
    const promotionId =
      promotion.valid === true && typeof promotionRecord.id === 'string'
        ? promotionRecord.id
        : null;

    const result = await this.prisma.$transaction(async (tx) => {
      const subscription = await tx.subscription.create({
        data: {
          userId: customer.id,
          status: 'active',
          startsAt: now,
          endsAt,
          branchId,
        },
      });

      const item = await tx.subscriptionItem.create({
        data: {
          subscriptionId: subscription.id,
          planPriceId: quote.plan.price_id,
          quantity: 1,
          seatCount: quote.seats,
          unitPriceCents: quote.plan.unit_price_cents,
          currency: quote.currency,
        },
      });

      await tx.subscriptionSeat.createMany({
        data: Array.from({ length: quote.seats }, (_, index) => ({
          subscriptionItemId: item.id,
          studentUserId: index === 0 ? student.id : null,
          seatNo: index + 1,
        })),
      });

      for (const addon of quote.addons ?? []) {
        await tx.subscriptionItemAddon.create({
          data: {
            subscriptionItemId: item.id,
            addonPriceId: addon.price_id,
            quantity: addon.quantity,
            unitPriceCents: addon.unit_price_cents,
            currency: quote.currency,
          },
        });
      }

      if (promotionId) {
        await tx.promotionRedemption.create({
          data: {
            promotionId,
            userId: customer.id,
            subscriptionId: subscription.id,
          },
        });

        if (quote.discount_cents > 0) {
          await tx.subscriptionDiscount.create({
            data: {
              subscriptionItemId: item.id,
              promotionId,
              discountCents: quote.discount_cents,
              currency: quote.currency,
            },
          });
        }
      }

      const cohort = await this.findCheckoutCohort(tx, {
        cohortId: dto.cohort_id,
        planId: plan.id,
        branchId,
        deliveryMode: dto.delivery_mode,
      });

      const enrollment = cohort
        ? await tx.enrollment.upsert({
            where: {
              cohortId_studentUserId: {
                cohortId: cohort.id,
                studentUserId: student.id,
              },
            },
            create: {
              cohortId: cohort.id,
              studentUserId: student.id,
              status: 'active',
            },
            update: { status: 'active' },
          })
        : null;

      if (dto.session_id) {
        await tx.landingEvent.create({
          data: {
            sessionId: dto.session_id,
            userId: customer.id,
            event: 'checkout_confirmed',
            props: {
              plan_code: dto.plan_code,
              delivery_mode: dto.delivery_mode,
              billing_period_months: dto.billing_period_months,
              subscription_id: subscription.id,
              enrollment_id: enrollment?.id ?? null,
              total_cents: quote.total_cents,
            },
          },
        });
      }

      return {
        subscription,
        item,
        enrollment,
        cohort,
      };
    });

    return {
      ok: true,
      customer_user_id: customer.id,
      student_user_id: student.id,
      subscription: {
        id: result.subscription.id,
        item_id: result.item.id,
        status: result.subscription.status,
        starts_at: this.toIso(result.subscription.startsAt),
        ends_at: this.toIso(result.subscription.endsAt),
        subtotal_cents: quote.subtotal_cents,
        discount_cents: quote.discount_cents,
        total_cents: quote.total_cents,
        currency: quote.currency,
      },
      enrollment: result.enrollment
        ? {
            id: result.enrollment.id,
            status: result.enrollment.status,
            cohort: result.cohort
              ? {
                  id: result.cohort.id,
                  name: result.cohort.name,
                  delivery_mode: result.cohort.deliveryMode,
                  start_date: this.toIso(result.cohort.startDate),
                }
              : null,
          }
        : null,
      quote,
      next_steps: result.enrollment
        ? ['subscription_active', 'student_enrolled']
        : ['subscription_active', 'cohort_assignment_pending'],
    };
  }

  async validatePromotion(dto: ValidatePromotionDto) {
    let branchId: string | undefined;
    if (dto.branch_code) {
      const branch = await this.prisma.branch.findFirst({
        where: { code: { equals: dto.branch_code, mode: 'insensitive' } },
      });
      if (!branch) {
        return {
          code: dto.code,
          valid: false,
          reason: 'branch_not_found',
          discount_cents: 0,
          promotion: null,
          applied_rules: [],
        };
      }
      branchId = branch.id;
    }

    let planId: string | undefined;
    if (dto.plan_code) {
      const plan = await this.prisma.plan.findFirst({
        where: { code: { equals: dto.plan_code, mode: 'insensitive' }, isActive: true },
      });
      if (!plan) {
        return {
          code: dto.code,
          valid: false,
          reason: 'plan_not_found',
          discount_cents: 0,
          promotion: null,
          applied_rules: [],
        };
      }
      planId = plan.id;
    }

    const evaluation = await this.evaluatePromotion({
      code: dto.code,
      planId,
      branchId,
      level: dto.level,
      deliveryMode: dto.delivery_mode,
      billingPeriodMonths: dto.billing_period_months,
      userId: dto.user_id,
      currency: this.normalizeCurrency(dto.currency),
      subtotalCents: dto.subtotal_cents,
      now: new Date(),
    });

    return {
      code: dto.code,
      valid: evaluation.valid,
      reason: evaluation.reason,
      discount_cents: evaluation.discount_cents ?? 0,
      promotion: evaluation.promotion ? this.mapPromotion(evaluation.promotion) : null,
      applied_rules: evaluation.applied_rules,
    };
  }

  async getBranches() {
    const branches = await this.prisma.branch.findMany({
      orderBy: [{ name: 'asc' }],
    });
    return {
      items: branches.map((branch) => this.mapBranch(branch)),
      count: branches.length,
    };
  }

  async getCohorts(query: CohortsQueryDto) {
    const branchId = await this.resolveBranchId(query.branch_code);
    const limit = query.limit ?? 20;
    const where: any = {
      ...(branchId ? { branchId } : {}),
      ...(query.delivery_mode ? { deliveryMode: query.delivery_mode } : {}),
      ...(query.status ? { status: query.status } : { status: { in: ['planned', 'active'] } }),
      ...(query.starts_from || query.starts_to
        ? {
            startDate: {
              ...(query.starts_from ? { gte: new Date(query.starts_from) } : {}),
              ...(query.starts_to ? { lte: new Date(query.starts_to) } : {}),
            },
          }
        : {}),
    };

    const cohorts = await this.prisma.cohort.findMany({
      where,
      include: {
        branch: { select: { id: true, code: true, name: true, city: true } },
        course: {
          select: {
            id: true,
            title: true,
            subject: { select: { id: true, code: true, name: true } },
            grade: { select: { id: true, level: true, number: true } },
          },
        },
        _count: { select: { enrollments: true, cohortSchedules: true } },
      },
      orderBy: [{ startDate: 'asc' }, { createdAt: 'desc' }],
      take: limit,
    });

    return {
      items: cohorts.map((cohort) => this.mapCohort(cohort)),
      count: cohorts.length,
    };
  }

  async getCohortById(cohortId: string) {
    const cohort = await this.prisma.cohort.findUnique({
      where: { id: cohortId },
      include: {
        branch: { select: { id: true, code: true, name: true, city: true } },
        course: {
          select: {
            id: true,
            title: true,
            subject: { select: { id: true, code: true, name: true } },
            grade: { select: { id: true, level: true, number: true } },
          },
        },
        _count: { select: { enrollments: true, cohortSchedules: true } },
      },
    });

    if (!cohort) {
      throw new NotFoundException('Cohort not found');
    }

    return { item: this.mapCohort(cohort) };
  }

  async getCohortSchedule(cohortId: string) {
    const cohort = await this.prisma.cohort.findUnique({ where: { id: cohortId } });
    if (!cohort) {
      throw new NotFoundException('Cohort not found');
    }

    const schedules = await this.prisma.cohortSchedule.findMany({
      where: { cohortId },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            contentType: true,
            durationMinutes: true,
            module: {
              select: {
                id: true,
                moduleIndex: true,
                title: true,
                course: { select: { id: true, title: true } },
              },
            },
          },
        },
      },
      orderBy: [{ scheduledAt: 'asc' }],
    });

    return {
      cohort_id: cohortId,
      items: schedules.map((item) => ({
        id: item.id,
        cohort_id: item.cohortId,
        lesson_id: item.lessonId,
        scheduled_at: this.toIso(item.scheduledAt),
        meeting_no: item.meetingNo,
        status: item.status,
        lesson: {
          id: item.lesson.id,
          title: item.lesson.title,
          content_type: item.lesson.contentType,
          duration_minutes: item.lesson.durationMinutes,
          module: {
            id: item.lesson.module.id,
            module_index: item.lesson.module.moduleIndex,
            title: item.lesson.module.title,
            course: {
              id: item.lesson.module.course.id,
              title: item.lesson.module.course.title,
            },
          },
        },
      })),
      count: schedules.length,
    };
  }

  async getTestimonials(query: TestimonialsQueryDto) {
    let subjectId: number | undefined;
    if (query.subject_code) {
      const subject = await this.prisma.subject.findFirst({
        where: { code: { equals: query.subject_code, mode: 'insensitive' } },
      });
      if (!subject) {
        return { items: [], count: 0 };
      }
      subjectId = subject.id;
    }

    const testimonials = await this.prisma.testimonial.findMany({
      where: {
        isActive: true,
        ...(query.level ? { level: query.level } : {}),
        ...(query.delivery_mode ? { deliveryMode: query.delivery_mode } : {}),
        ...(subjectId ? { subjectId } : {}),
      },
      include: {
        subject: { select: { id: true, code: true, name: true } },
      },
      orderBy: [{ createdAt: 'desc' }],
      take: query.limit ?? 20,
    });

    return {
      items: testimonials.map((item) => ({
        id: item.id,
        level: item.level,
        delivery_mode: item.deliveryMode,
        name: item.name,
        role: item.role,
        text: item.text,
        rating: item.rating,
        subject_code: item.subject?.code ?? null,
        subject_name: item.subject?.name ?? null,
        created_at: this.toIso(item.createdAt),
      })),
      count: testimonials.length,
    };
  }

  async getStats() {
    const stats = await this.prisma.publicStat.findMany({
      orderBy: [{ key: 'asc' }],
    });
    const items = stats.map((item) => ({
      key: item.key,
      value: item.value,
      updated_at: this.toIso(item.updatedAt),
    }));
    return {
      items,
      count: items.length,
      by_key: Object.fromEntries(items.map((item) => [item.key, item.value])),
    };
  }

  async getFaq(query: FaqQueryDto) {
    const faq = await this.prisma.faq.findMany({
      where: {
        isActive: true,
        ...(query.level ? { level: query.level } : {}),
        ...(query.delivery_mode ? { deliveryMode: query.delivery_mode } : {}),
      },
      orderBy: [{ position: 'asc' }, { updatedAt: 'desc' }],
      take: query.limit ?? 20,
    });

    return {
      items: faq.map((item) => ({
        id: item.id,
        level: item.level,
        delivery_mode: item.deliveryMode,
        question: item.question,
        answer: item.answer,
        position: item.position,
        updated_at: this.toIso(item.updatedAt),
      })),
      count: faq.length,
    };
  }

  async getLandingContent(query: LandingContentQueryDto) {
    const sections = await this.prisma.landingSection.findMany({
      where: {
        isActive: true,
        ...(query.key ? { key: query.key } : {}),
      },
      orderBy: [{ key: 'asc' }],
    });

    const items = sections.map((item) => ({
      id: item.id,
      key: item.key,
      content: item.content,
      updated_at: this.toIso(item.updatedAt),
    }));

    return {
      items,
      count: items.length,
      by_key: Object.fromEntries(items.map((item) => [item.key, item.content])),
    };
  }

  async createEvent(dto: CreatePublicEventDto) {
    const created = await this.prisma.landingEvent.create({
      data: {
        sessionId: dto.session_id,
        userId: dto.user_id,
        event: dto.event,
        props: dto.props as any,
        occurredAt: dto.occurred_at ? new Date(dto.occurred_at) : undefined,
      },
    });

    return {
      ok: true,
      event_id: created.id,
      occurred_at: this.toIso(created.occurredAt),
    };
  }

  async getExperiments(query: ExperimentsQueryDto) {
    const activeExperiments = await this.prisma.experiment.findMany({
      where: { isActive: true },
      orderBy: [{ key: 'asc' }],
    });

    if (!query.session_id) {
      return {
        items: activeExperiments.map((experiment) => ({
          experiment_key: experiment.key,
          is_active: experiment.isActive,
          variants: experiment.variants,
          updated_at: this.toIso(experiment.updatedAt),
        })),
        count: activeExperiments.length,
      };
    }

    const items = await Promise.all(
      activeExperiments.map((experiment) =>
        this.getExperimentWithAssignment(experiment, query.session_id as string, query.user_id),
      ),
    );

    return {
      session_id: query.session_id,
      items,
      count: items.length,
    };
  }

  private hasCheckoutContact(person?: { email?: string; phone?: string }) {
    return Boolean(person?.email?.trim() || person?.phone?.trim());
  }

  private async findOrCreateCheckoutUser(
    person: { email?: string; phone?: string; password?: string } | undefined,
    roleId: number,
  ) {
    const email = person?.email?.trim().toLowerCase() || undefined;
    const phone = person?.phone?.trim() || undefined;
    if (!email && !phone) {
      throw new BadRequestException('checkout_contact_required');
    }

    const existing = await this.prisma.user.findFirst({
      where: {
        OR: [
          ...(email ? [{ email: { equals: email, mode: 'insensitive' as const } }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
    });

    if (existing) {
      await this.ensureUserRole(existing.id, roleId);
      const patch: { email?: string; phone?: string } = {};
      if (!existing.email && email) patch.email = email;
      if (!existing.phone && phone) patch.phone = phone;
      if (Object.keys(patch).length > 0) {
        return this.prisma.user.update({ where: { id: existing.id }, data: patch });
      }
      return existing;
    }

    const passwordHash = await bcrypt.hash(person?.password?.trim() || randomUUID(), 10);
    const created = await this.prisma.user.create({
      data: {
        email: email ?? null,
        phone: phone ?? null,
        passwordHash,
        status: 'active',
      },
    });
    await this.ensureUserRole(created.id, roleId);
    return created;
  }

  private async ensureUserRole(userId: string, roleId: number) {
    await this.prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
      create: {
        userId,
        roleId,
      },
      update: {},
    });
  }

  private async findCheckoutCohort(
    tx: any,
    params: {
      cohortId?: string;
      planId: string;
      branchId?: string;
      deliveryMode: string;
    },
  ) {
    if (params.cohortId) {
      const cohort = await tx.cohort.findUnique({ where: { id: params.cohortId } });
      if (!cohort) {
        throw new NotFoundException('Cohort not found');
      }
      return cohort;
    }

    const planCourses = await tx.planCourse.findMany({
      where: { planId: params.planId },
      select: { courseId: true },
    });
    const courseIds = planCourses.map((item: { courseId: string }) => item.courseId);
    if (courseIds.length === 0) {
      return null;
    }

    const where: any = {
      courseId: { in: courseIds },
      deliveryMode: params.deliveryMode,
      status: { in: ['active', 'planned'] },
      ...(params.branchId ? { OR: [{ branchId: params.branchId }, { branchId: null }] } : {}),
    };

    return tx.cohort.findFirst({
      where,
      orderBy: [{ status: 'asc' }, { startDate: 'asc' }, { createdAt: 'desc' }],
    });
  }

  private addMonths(value: Date, months: number) {
    const next = new Date(value);
    next.setMonth(next.getMonth() + months);
    return next;
  }

  private async resolveBranchId(branchCode?: string): Promise<string | undefined> {
    if (!branchCode) {
      return undefined;
    }

    const branch = await this.prisma.branch.findFirst({
      where: {
        code: {
          equals: branchCode,
          mode: 'insensitive',
        },
      },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    return branch.id;
  }

  private async findPlanByCode(planCode: string, activeOnly: boolean) {
    const plan = await this.prisma.plan.findFirst({
      where: {
        code: { equals: planCode, mode: 'insensitive' },
        ...(activeOnly ? { isActive: true } : {}),
      },
    });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }
    return plan;
  }

  private async findAddonByCode(addonCode: string) {
    const addon = await this.prisma.addon.findFirst({
      where: { code: { equals: addonCode, mode: 'insensitive' }, isActive: true },
    });
    if (!addon) {
      throw new NotFoundException(`Addon ${addonCode} not found`);
    }
    return addon;
  }

  private buildPlanPriceWhere(params: {
    asOf: Date;
    branchId?: string;
    deliveryMode?: string;
    billingPeriodMonths?: number;
    currency?: string;
    includeBranchFallback: boolean;
    includeAllBranchesWhenNoBranch: boolean;
  }) {
    const where: any = {
      isActive: true,
      ...(params.deliveryMode ? { deliveryMode: params.deliveryMode } : {}),
      ...(typeof params.billingPeriodMonths === 'number'
        ? { billingPeriodMonths: params.billingPeriodMonths }
        : {}),
      ...(params.currency ? { currency: this.normalizeCurrency(params.currency) } : {}),
      AND: this.buildDateWindowFilter(params.asOf),
    };

    if (params.branchId) {
      if (params.includeBranchFallback) {
        where.OR = [{ branchId: params.branchId }, { branchId: null }];
      } else {
        where.branchId = params.branchId;
      }
    } else if (!params.includeAllBranchesWhenNoBranch) {
      where.branchId = null;
    }

    return where;
  }

  private async findBestPlanPrice(params: {
    planId: string;
    branchId?: string;
    deliveryMode: string;
    billingPeriodMonths: number;
    currency: string;
    now: Date;
  }) {
    const baseWhere = {
      planId: params.planId,
      isActive: true,
      deliveryMode: params.deliveryMode,
      billingPeriodMonths: params.billingPeriodMonths,
      currency: params.currency,
      AND: this.buildDateWindowFilter(params.now),
    };

    if (params.branchId) {
      const branchSpecific = await this.prisma.planPrice.findFirst({
        where: { ...baseWhere, branchId: params.branchId },
        include: {
          branch: { select: { code: true, name: true } },
        },
        orderBy: [{ effectiveFrom: 'desc' }, { createdAt: 'desc' }],
      });
      if (branchSpecific) {
        return branchSpecific;
      }
    }

    const globalPrice = await this.prisma.planPrice.findFirst({
      where: { ...baseWhere, branchId: null },
      include: {
        branch: { select: { code: true, name: true } },
      },
      orderBy: [{ effectiveFrom: 'desc' }, { createdAt: 'desc' }],
    });

    if (globalPrice) {
      return globalPrice;
    }

    if (!params.branchId) {
      return this.prisma.planPrice.findFirst({
        where: baseWhere,
        include: {
          branch: { select: { code: true, name: true } },
        },
        orderBy: [{ priceCents: 'asc' }, { createdAt: 'desc' }],
      });
    }

    return null;
  }

  private async findBestAddonPrice(params: {
    addonId: string;
    branchId?: string;
    deliveryMode: string;
    billingPeriodMonths: number;
    currency: string;
    now: Date;
  }) {
    const where: any = {
      addonId: params.addonId,
      isActive: true,
      currency: params.currency,
      AND: [
        ...this.buildDateWindowFilter(params.now),
        { OR: [{ deliveryMode: params.deliveryMode }, { deliveryMode: null }] },
        { OR: [{ billingPeriodMonths: params.billingPeriodMonths }, { billingPeriodMonths: null }] },
      ],
      ...(params.branchId
        ? { OR: [{ branchId: params.branchId }, { branchId: null }] }
        : {}),
    };

    const candidates = await this.prisma.addonPrice.findMany({
      where,
      include: {
        branch: { select: { code: true, name: true } },
      },
    });

    if (candidates.length === 0) {
      return null;
    }

    const scored = candidates
      .map((candidate) => ({
        candidate,
        score: this.scoreAddonPrice(candidate, params),
      }))
      .sort((a, b) => {
        if (a.score !== b.score) {
          return b.score - a.score;
        }
        return a.candidate.priceCents - b.candidate.priceCents;
      });

    return scored[0]?.candidate ?? null;
  }

  private scoreAddonPrice(
    candidate: {
      branchId: string | null;
      deliveryMode: string | null;
      billingPeriodMonths: number | null;
      isOneTime: boolean;
    },
    params: {
      branchId?: string;
      deliveryMode: string;
      billingPeriodMonths: number;
    },
  ) {
    let score = 0;
    if (params.branchId) {
      score += candidate.branchId === params.branchId ? 100 : candidate.branchId === null ? 80 : 0;
    } else {
      score += candidate.branchId === null ? 90 : 70;
    }

    score += candidate.deliveryMode === params.deliveryMode ? 20 : candidate.deliveryMode === null ? 10 : 0;
    score +=
      candidate.billingPeriodMonths === params.billingPeriodMonths
        ? 8
        : candidate.billingPeriodMonths === null
          ? 4
          : 0;
    score += candidate.isOneTime ? 1 : 0;
    return score;
  }

  private buildDateWindowFilter(now: Date) {
    return [
      { OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: now } }] },
      { OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }] },
    ];
  }

  private async evaluatePromotion(
    context: PromotionValidationContext,
  ): Promise<PromotionEvaluationResult> {
    const code = context.code.trim();
    if (!code) {
      return this.invalidPromotion('empty_code');
    }

    const promotion = await this.prisma.promotion.findFirst({
      where: { code: { equals: code, mode: 'insensitive' } },
      include: { rules: true },
    });

    if (!promotion) {
      return this.invalidPromotion('not_found');
    }

    if (!promotion.isActive) {
      return this.invalidPromotion('inactive', promotion);
    }

    if (promotion.startsAt && promotion.startsAt > context.now) {
      return this.invalidPromotion('not_started', promotion);
    }
    if (promotion.endsAt && promotion.endsAt < context.now) {
      return this.invalidPromotion('expired', promotion);
    }

    if (promotion.maxRedemptions !== null) {
      const totalRedemptions = await this.prisma.promotionRedemption.count({
        where: { promotionId: promotion.id },
      });
      if (totalRedemptions >= promotion.maxRedemptions) {
        return this.invalidPromotion('max_redemptions_reached', promotion);
      }
    }

    if (promotion.maxRedemptionsPerUser !== null) {
      if (!context.userId) {
        return this.invalidPromotion('user_id_required', promotion);
      }
      const userRedemptions = await this.prisma.promotionRedemption.count({
        where: { promotionId: promotion.id, userId: context.userId },
      });
      if (userRedemptions >= promotion.maxRedemptionsPerUser) {
        return this.invalidPromotion('max_redemptions_per_user_reached', promotion);
      }
    }

    if (promotion.discountType === 'fixed' && promotion.currency && context.currency) {
      if (promotion.currency.toUpperCase() !== context.currency.toUpperCase()) {
        return this.invalidPromotion('currency_mismatch', promotion);
      }
    }

    const appliedRules = await this.evaluatePromotionRules(promotion.rules, context);
    if (appliedRules.some((rule) => !rule.matched)) {
      return this.invalidPromotion('rules_not_matched', promotion, appliedRules);
    }

    const discountCents =
      typeof context.subtotalCents === 'number'
        ? this.calculateDiscountCents(promotion, context.subtotalCents)
        : null;

    return {
      valid: true,
      reason: null,
      promotion,
      discount_cents: discountCents,
      applied_rules: appliedRules,
    };
  }

  private async evaluatePromotionRules(
    rules: any[],
    context: PromotionValidationContext,
  ): Promise<PromotionRuleResult[]> {
    const results: PromotionRuleResult[] = [];
    for (const rule of rules) {
      const type = String(rule.ruleType ?? '').toLowerCase();
      let matched = true;
      let detail = 'matched';

      switch (type) {
        case 'plan':
          matched = Boolean(context.planId && rule.planId && context.planId === rule.planId);
          detail = matched ? 'plan_match' : 'plan_mismatch';
          break;
        case 'level':
          matched = Boolean(
            context.level &&
              rule.level &&
              context.level.toUpperCase() === String(rule.level).toUpperCase(),
          );
          detail = matched ? 'level_match' : 'level_mismatch';
          break;
        case 'delivery_mode':
          matched = Boolean(
            context.deliveryMode &&
              rule.deliveryMode &&
              context.deliveryMode.toUpperCase() === String(rule.deliveryMode).toUpperCase(),
          );
          detail = matched ? 'delivery_mode_match' : 'delivery_mode_mismatch';
          break;
        case 'branch':
          matched = Boolean(context.branchId && rule.branchId && context.branchId === rule.branchId);
          detail = matched ? 'branch_match' : 'branch_mismatch';
          break;
        case 'min_months':
          matched = Boolean(
            typeof context.billingPeriodMonths === 'number' &&
              typeof rule.minMonths === 'number' &&
              context.billingPeriodMonths >= rule.minMonths,
          );
          detail = matched ? 'min_months_match' : 'min_months_mismatch';
          break;
        case 'first_time_user':
          if (!context.userId) {
            matched = false;
            detail = 'user_id_required';
            break;
          }
          const existingSubscriptions = await this.prisma.subscription.count({
            where: { userId: context.userId },
          });
          matched = existingSubscriptions === 0;
          detail = matched ? 'first_time_user_match' : 'first_time_user_mismatch';
          break;
        default:
          matched = false;
          detail = 'unsupported_rule_type';
          break;
      }

      results.push({ rule_type: type, matched, detail });
    }
    return results;
  }

  private calculateDiscountCents(promotion: any, subtotalCents: number) {
    const subtotal = Math.max(0, subtotalCents);
    if (subtotal === 0) {
      return 0;
    }

    const discountType = String(promotion.discountType ?? '').toLowerCase();
    const discountValue = this.toNumber(promotion.discountValue);
    let discountCents = 0;

    if (discountType === 'percent') {
      discountCents = Math.floor((subtotal * discountValue) / 100);
    } else if (discountType === 'fixed') {
      // Fixed promo is treated as amount in the same smallest unit as price_cents.
      discountCents = Math.round(discountValue);
    }

    return Math.max(0, Math.min(subtotal, discountCents));
  }

  private invalidPromotion(
    reason: string,
    promotion: any | null = null,
    appliedRules: PromotionRuleResult[] = [],
  ): PromotionEvaluationResult {
    return {
      valid: false,
      reason,
      promotion,
      discount_cents: 0,
      applied_rules: appliedRules,
    };
  }

  private async getExperimentWithAssignment(experiment: any, sessionId: string, userId?: string) {
    const variants = this.asRecord(experiment.variants);
    const variantKeys = Object.keys(variants);
    const selectedVariant = this.pickVariant(
      experiment.id,
      sessionId,
      variantKeys.length > 0 ? variantKeys : ['control'],
    );

    const assignment = await this.prisma.experimentAssignment.upsert({
      where: {
        experimentId_sessionId: {
          experimentId: experiment.id,
          sessionId,
        },
      },
      create: {
        experimentId: experiment.id,
        sessionId,
        userId,
        variant: selectedVariant,
      },
      update: userId ? { userId } : {},
    });

    return {
      experiment_key: experiment.key,
      variant: assignment.variant,
      payload: variants[assignment.variant] ?? null,
      variants: experiment.variants,
      assigned_at: this.toIso(assignment.assignedAt),
    };
  }

  private pickVariant(experimentId: string, sessionId: string, variants: string[]) {
    if (variants.length === 0) {
      return 'control';
    }
    const hash = createHash('sha256').update(`${experimentId}:${sessionId}`).digest('hex');
    const raw = parseInt(hash.slice(0, 8), 16);
    const index = raw % variants.length;
    return variants[index] ?? variants[0] ?? 'control';
  }

  private mapPlan(plan: any, planPrices: any[], includePrices: boolean) {
    const mappedPrices = planPrices.map((price) => this.mapPlanPrice(price));
    const cheapest = mappedPrices.reduce<any | null>((min, item) => {
      if (!min || item.price_cents < min.price_cents) {
        return item;
      }
      return min;
    }, null);

    const out: any = {
      id: plan.id,
      plan_code: plan.code,
      name: plan.name,
      level: plan.level,
      is_active: plan.isActive,
      created_at: this.toIso(plan.createdAt),
      updated_at: this.toIso(plan.updatedAt),
      starting_price_cents: cheapest?.price_cents ?? null,
      starting_currency: cheapest?.currency ?? null,
    };
    if (includePrices) {
      out.prices = mappedPrices;
    }
    return out;
  }

  private mapPlanPrice(price: any) {
    return {
      id: price.id,
      plan_id: price.planId,
      branch_id: price.branchId,
      branch_code: price.branch?.code ?? null,
      branch_name: price.branch?.name ?? null,
      delivery_mode: price.deliveryMode,
      billing_period_months: price.billingPeriodMonths,
      currency: price.currency,
      price_cents: price.priceCents,
      seat_included: price.seatIncluded,
      is_active: price.isActive,
      effective_from: this.toIso(price.effectiveFrom),
      effective_to: this.toIso(price.effectiveTo),
      created_at: this.toIso(price.createdAt),
    };
  }

  private mapBranch(branch: any) {
    return {
      id: branch.id,
      code: branch.code,
      name: branch.name,
      city: branch.city,
      timezone: branch.timezone,
      created_at: this.toIso(branch.createdAt),
    };
  }

  private mapCohort(cohort: any) {
    return {
      id: cohort.id,
      name: cohort.name,
      status: cohort.status,
      delivery_mode: cohort.deliveryMode,
      start_date: this.toIso(cohort.startDate),
      end_date: this.toIso(cohort.endDate),
      timezone: cohort.timezone,
      created_at: this.toIso(cohort.createdAt),
      branch: cohort.branch
        ? {
            id: cohort.branch.id,
            code: cohort.branch.code,
            name: cohort.branch.name,
            city: cohort.branch.city,
          }
        : null,
      course: cohort.course
        ? {
            id: cohort.course.id,
            title: cohort.course.title,
            subject: cohort.course.subject
              ? {
                  id: cohort.course.subject.id,
                  code: cohort.course.subject.code,
                  name: cohort.course.subject.name,
                }
              : null,
            grade: cohort.course.grade
              ? {
                  id: cohort.course.grade.id,
                  level: cohort.course.grade.level,
                  number: cohort.course.grade.number,
                }
              : null,
          }
        : null,
      enrollment_count: cohort._count?.enrollments ?? 0,
      schedule_count: cohort._count?.cohortSchedules ?? 0,
    };
  }

  private mapPromotion(promotion: any) {
    return {
      id: promotion.id,
      code: promotion.code,
      name: promotion.name,
      discount_type: promotion.discountType,
      discount_value: this.toNumber(promotion.discountValue),
      currency: promotion.currency,
      starts_at: this.toIso(promotion.startsAt),
      ends_at: this.toIso(promotion.endsAt),
      max_redemptions: promotion.maxRedemptions,
      max_redemptions_per_user: promotion.maxRedemptionsPerUser,
      is_stackable: promotion.isStackable,
      is_active: promotion.isActive,
    };
  }

  private normalizeCurrency(currency?: string) {
    return (currency ?? 'IDR').toUpperCase();
  }

  private toNumber(value: unknown) {
    if (typeof value === 'number') {
      return value;
    }
    if (value && typeof value === 'object' && 'toNumber' in value) {
      const fn = (value as { toNumber?: () => number }).toNumber;
      if (typeof fn === 'function') {
        return fn.call(value);
      }
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private toIso(value: Date | null | undefined) {
    return value ? value.toISOString() : null;
  }

  private asRecord(value: unknown): Record<string, any> {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as Record<string, any>;
    }
    return {};
  }

  async getPublicToken() {
    const payload = { type: 'public' };
    const token = await this.jwtService.signAsync(payload);
    return { access_token: token };
  }
}
