import { AddonPricesModule } from './addon-prices/addon-prices.module';
import { AddonsModule } from './addons/addons.module';
import { AttemptAnswersModule } from './attempt-answers/attempt-answers.module';
import { AttemptsModule } from './attempts/attempts.module';
import { CohortSchedulesModule } from './cohort-schedules/cohort-schedules.module';
import { CohortsModule } from './cohorts/cohorts.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';
import { ExperimentAssignmentsModule } from './experiment-assignments/experiment-assignments.module';
import { ExperimentsModule } from './experiments/experiments.module';
import { FaqsModule } from './faqs/faqs.module';
import { GradesModule } from './grades/grades.module';
import { LandingEventsModule } from './landing-events/landing-events.module';
import { LandingSectionsModule } from './landing-sections/landing-sections.module';
import { LessonsModule } from './lessons/lessons.module';
import { ModulesModule } from './modules/modules.module';
import { PlanPricesModule } from './plan-prices/plan-prices.module';
import { PlansModule } from './plans/plans.module';
import { PromotionRedemptionsModule } from './promotion-redemptions/promotion-redemptions.module';
import { PromotionRulesModule } from './promotion-rules/promotion-rules.module';
import { PromotionsModule } from './promotions/promotions.module';
import { PublicStatsModule } from './public-stats/public-stats.module';
import { QuestionChoicesModule } from './question-choices/question-choices.module';
import { QuestionsModule } from './questions/questions.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { RolesModule } from './roles/roles.module';
import { SubjectsModule } from './subjects/subjects.module';
import { SubscriptionDiscountsModule } from './subscription-discounts/subscription-discounts.module';
import { SubscriptionItemAddonsModule } from './subscription-item-addons/subscription-item-addons.module';
import { SubscriptionItemsModule } from './subscription-items/subscription-items.module';
import { SubscriptionSeatsModule } from './subscription-seats/subscription-seats.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { TestimonialsModule } from './testimonials/testimonials.module';
import { TopicsModule } from './topics/topics.module';

import { Module } from '@nestjs/common';

@Module({
  imports: [
    AddonPricesModule,
    AddonsModule,
    AttemptAnswersModule,
    AttemptsModule,
    CohortSchedulesModule,
    CohortsModule,
    EnrollmentsModule,
    ExperimentAssignmentsModule,
    ExperimentsModule,
    FaqsModule,
    GradesModule,
    LandingEventsModule,
    LandingSectionsModule,
    LessonsModule,
    ModulesModule,
    PlanPricesModule,
    PlansModule,
    PromotionRedemptionsModule,
    PromotionRulesModule,
    PromotionsModule,
    PublicStatsModule,
    QuestionChoicesModule,
    QuestionsModule,
    QuizzesModule,
    RolesModule,
    SubjectsModule,
    SubscriptionDiscountsModule,
    SubscriptionItemAddonsModule,
    SubscriptionItemsModule,
    SubscriptionSeatsModule,
    SubscriptionsModule,
    TestimonialsModule,
    TopicsModule,
  ],
})
export class GeneratedResourcesModule {}
