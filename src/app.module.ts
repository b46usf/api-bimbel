import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { EncryptionInterceptor } from './interceptors/encryption.interceptor';
import { BranchesModule } from './branches/branches.module';
import { CoursesModule } from './courses/courses.module';
import { GeneratedResourcesModule } from './generated-resources/generated-resources.module';
import { PublicApiModule } from './public-api/public-api.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    BranchesModule,
    CoursesModule,
    GeneratedResourcesModule,
    PublicApiModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: EncryptionInterceptor,
    },
  ],
})
export class AppModule {}
