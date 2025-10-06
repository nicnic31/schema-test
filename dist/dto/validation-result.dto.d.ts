export declare class ValidationResultDto {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    schemaType?: string;
    extractedSchema?: any;
    messages?: string[];
}
