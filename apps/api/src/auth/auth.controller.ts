import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('staff/login')
  loginStaff(@Body() body: { email: string; password: string }) {
    return this.authService.loginStaff(body.email, body.password);
  }
}
