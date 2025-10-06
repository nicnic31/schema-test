import { Controller, Get, Post, Body, HttpException, HttpStatus } from '@nestjs/common';
import { AppService } from './app.service';
import { ValidateSchemaDto } from './dto/validate-schema.dto';
import { ValidationResultDto } from './dto/validation-result.dto';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('test-validator')
  async testValidator() {
    return await this.appService.testValidatorDirect();
  }

  @Post('validate-schema')
  async validateSchema(@Body() validateSchemaDto: ValidateSchemaDto): Promise<ValidationResultDto> {
    try {
      return await this.appService.validateSchema(validateSchemaDto);
    } catch (error) {
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Schema validation failed',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('validate-schema-org')
  async validateWithSchemaOrg(@Body() validateSchemaDto: ValidateSchemaDto): Promise<ValidationResultDto> {
    try {
      return await this.appService.validateWithSchemaOrgCompatible(validateSchemaDto.url);
    } catch (error) {
      throw new HttpException(
        {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Enhanced schema validation failed',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
