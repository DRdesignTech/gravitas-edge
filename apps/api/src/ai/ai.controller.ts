import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../common/types/auth.types';
import { AiService } from './ai.service';
import { ChatRequestDto, ChatResponseDto } from './dto/chat.dto';
import {
  OpportunityInsightsRequestDto,
  OpportunityInsightsResponseDto,
} from './dto/opportunity-insights.dto';

@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Public()
  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({
    summary: 'Executive AI Chatbot interaction endpoint powered by gpt-4o-mini',
    description:
      'Processes candidate questions against Gravitas Edge business intelligence, FAQs, navigation, and promotional rules, returning structured answers with action deep-links.',
  })
  @ApiResponse({
    status: 200,
    description: 'AI response generated successfully',
    type: ChatResponseDto,
  })
  async chat(@Body() dto: ChatRequestDto): Promise<ChatResponseDto> {
    return this.aiService.generateChatResponse(dto.message, dto.history);
  }

  @Post('opportunity-insights')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({
    summary: 'Generate AI profile enhancement, skills, and course insights for an opportunity',
    description:
      'Analyzes the selected opportunity (enforcing vault access redaction) against the authenticated user’s anonymized career profile to return tailored profile enhancements, skills, and courses.',
  })
  @ApiResponse({
    status: 200,
    description: 'Opportunity insights generated successfully',
    type: OpportunityInsightsResponseDto,
  })
  async getOpportunityInsights(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: OpportunityInsightsRequestDto,
  ): Promise<OpportunityInsightsResponseDto> {
    return this.aiService.generateOpportunityInsights(dto.opportunityId, user.id);
  }
}
