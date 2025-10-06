import { AppService } from './app.service';
import { ValidateSchemaDto } from './dto/validate-schema.dto';
import { ValidationResultDto } from './dto/validation-result.dto';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHello(): string;
    testValidator(): Promise<{
        success: boolean;
        validSchemaResult: any;
        invalidSchemaResult: any;
        validatorType: "string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function";
        validatorMethods: string[];
        validatorConstructor: any;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        validatorType: "string" | "number" | "bigint" | "boolean" | "symbol" | "undefined" | "object" | "function";
        validatorMethods: string[];
        validatorConstructor: any;
        validSchemaResult?: undefined;
        invalidSchemaResult?: undefined;
    }>;
    validateSchema(validateSchemaDto: ValidateSchemaDto): Promise<ValidationResultDto>;
    validateWithSchemaOrg(validateSchemaDto: ValidateSchemaDto): Promise<ValidationResultDto>;
}
