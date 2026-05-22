import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReversalService } from './reversal.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/user.decorator';
import { CompanyId } from '../auth/decorators/company.decorator';

@ApiTags('reversals')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('reversals')
export class ReversalController {
  constructor(private readonly reversalService: ReversalService) {}

  @Post('undo')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Kullanıcının son 15 saniyedeki son işlemini geri alır (Ctrl+Z)',
  })
  undoLast(
    @CompanyId() companyId: number,
    @CurrentUser('id') employeeId: number,
  ) {
    return this.reversalService.undoLastAction(companyId, employeeId);
  }

  @Post(':eventId/reverse')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Belirli bir işlemi olay günlüğünden tersine çevirir',
  })
  reverse(
    @CompanyId() companyId: number,
    @Param('eventId', ParseIntPipe) eventId: number,
    @CurrentUser('id') employeeId: number,
    @Body('reason') reason: string,
  ) {
    return this.reversalService.reverseEvent(
      companyId,
      eventId,
      employeeId,
      reason || 'Yönetici İptal Talebi',
    );
  }
}
