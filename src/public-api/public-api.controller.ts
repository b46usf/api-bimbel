import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { PublicApiService } from './public-api.service';
import { PublicAuthGuard } from '../auth/public-auth.guard';
import { PublicEndpoint } from '../auth/public-endpoint.decorator';
import { EncryptFields } from '../decorators/encrypt-fields.decorator';
import {
  CheckoutQuoteDto,
  CheckoutConfirmDto,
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

@Controller('v1/public')
@UseGuards(PublicAuthGuard)
export class PublicApiController {
  constructor(private readonly service: PublicApiService) {}

  @Get('landing')
  async getLanding(@Query() query: LandingQueryDto) {
    return this.service.getLanding(query);
  }

  @Get('plans')
  @EncryptFields(['items.starting_price_cents', 'items.prices.price_cents'])
  async getPlans(@Query() query: PlansQueryDto) {
    return this.service.getPlans(query);
  }

  @Get('plans/:plan_code')
  @EncryptFields(['item.starting_price_cents', 'item.prices.price_cents'])
  async getPlanByCode(@Param('plan_code') planCode: string, @Query() query: PlanPricesQueryDto) {
    return this.service.getPlanByCode(planCode, query);
  }

  @Get('plans/:plan_code/prices')
  async getPlanPrices(@Param('plan_code') planCode: string, @Query() query: PlanPricesQueryDto) {
    return this.service.getPlanPrices(planCode, query);
  }

  @Post('checkout/quote')
  @EncryptFields(['subtotal_cents', 'discount_cents', 'total_cents', 'plan.unit_price_cents', 'addons.unit_price_cents', 'addons.total_price_cents', 'promotion.discount_cents', 'promotion.promotion.discount_value'])
  async buildCheckoutQuote(@Body() body: CheckoutQuoteDto) {
    return this.service.buildCheckoutQuote(body);
  }

  @Post('checkout/confirm')
  @EncryptFields([
    'quote.subtotal_cents',
    'quote.discount_cents',
    'quote.total_cents',
    'quote.plan.unit_price_cents',
    'quote.addons.unit_price_cents',
    'quote.addons.total_price_cents',
    'quote.promotion.discount_cents',
    'quote.promotion.promotion.discount_value',
    'subscription.subtotal_cents',
    'subscription.discount_cents',
    'subscription.total_cents',
  ])
  async confirmCheckout(@Body() body: CheckoutConfirmDto) {
    return this.service.confirmCheckout(body);
  }

  @Post('promotions/validate')
  @EncryptFields(['discount_cents', 'promotion.discount_value'])
  async validatePromotion(@Body() body: ValidatePromotionDto) {
    return this.service.validatePromotion(body);
  }

  @Get('branches')
  async getBranches() {
    return this.service.getBranches();
  }

  @Get('cohorts')
  async getCohorts(@Query() query: CohortsQueryDto) {
    return this.service.getCohorts(query);
  }

  @Get('cohorts/:cohort_id')
  async getCohortById(@Param('cohort_id') cohortId: string) {
    return this.service.getCohortById(cohortId);
  }

  @Get('cohorts/:cohort_id/schedule')
  async getCohortSchedule(@Param('cohort_id') cohortId: string) {
    return this.service.getCohortSchedule(cohortId);
  }

  @Get('testimonials')
  async getTestimonials(@Query() query: TestimonialsQueryDto) {
    return this.service.getTestimonials(query);
  }

  @Get('stats')
  async getStats() {
    return this.service.getStats();
  }

  @Get('faq')
  async getFaq(@Query() query: FaqQueryDto) {
    return this.service.getFaq(query);
  }

  @Get('content/landing')
  async getLandingContent(@Query() query: LandingContentQueryDto) {
    return this.service.getLandingContent(query);
  }

  @Post('events')
  async createEvent(@Body() body: CreatePublicEventDto) {
    return this.service.createEvent(body);
  }

  @Get('experiments')
  async getExperiments(@Query() query: ExperimentsQueryDto) {
    return this.service.getExperiments(query);
  }

  @Post('token')
  @PublicEndpoint()
  async getPublicToken(): Promise<{ access_token: string }> {
    return this.service.getPublicToken();
  }
}
