"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
const structured_data_validator_1 = require("@adobe/structured-data-validator");
const axios_1 = require("axios");
let AppService = class AppService {
    constructor() {
        this.validator = new structured_data_validator_1.default();
        this.testValidator();
    }
    async testValidator() {
        try {
            const testSchema = {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Test Organization"
            };
            console.log('Testing validator with simple schema...');
            const testResult = await this.validator.validate(testSchema);
            console.log('Validator test result:', testResult);
        }
        catch (error) {
            console.error('Validator test failed:', error);
        }
    }
    async testValidatorDirect() {
        try {
            const testSchema = {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Test Organization"
            };
            const invalidSchema = {
                "@context": "https://schema.org",
                "@type": "InvalidType",
                "invalidProperty": "test"
            };
            console.log('Direct validator test...');
            const testResult = await this.validator.validate(testSchema);
            const invalidResult = await this.validator.validate(invalidSchema);
            console.log('Valid schema test result:', testResult);
            console.log('Invalid schema test result:', invalidResult);
            return {
                success: true,
                validSchemaResult: testResult,
                invalidSchemaResult: invalidResult,
                validatorType: typeof this.validator,
                validatorMethods: Object.getOwnPropertyNames(Object.getPrototypeOf(this.validator)),
                validatorConstructor: this.validator.constructor.name
            };
        }
        catch (error) {
            console.error('Direct validator test failed:', error);
            return {
                success: false,
                error: error.message,
                validatorType: typeof this.validator,
                validatorMethods: Object.getOwnPropertyNames(Object.getPrototypeOf(this.validator)),
                validatorConstructor: this.validator.constructor.name
            };
        }
    }
    async validateSchema(validateSchemaDto) {
        try {
            const { url } = validateSchemaDto;
            const response = await axios_1.default.get(url);
            const htmlContent = response.data;
            console.log('HTML Content Length:', htmlContent.length);
            console.log('HTML Preview:', htmlContent.substring(0, 500));
            const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gs;
            const matches = [...htmlContent.matchAll(jsonLdRegex)];
            console.log('JSON-LD Matches Found:', matches.length);
            if (matches.length > 0) {
                console.log('First match:', matches[0][1].substring(0, 200));
            }
            let result;
            if (matches.length > 0) {
                const allSchemas = [];
                for (const match of matches) {
                    try {
                        const jsonLdContent = match[1].trim();
                        console.log('Parsing JSON-LD:', jsonLdContent.substring(0, 100));
                        const schemaData = JSON.parse(jsonLdContent);
                        allSchemas.push(schemaData);
                        console.log('Successfully parsed schema:', schemaData);
                    }
                    catch (parseError) {
                        console.warn('Failed to parse JSON-LD:', parseError);
                        console.log('Problematic JSON-LD content:', match[1]);
                    }
                }
                console.log('Total schemas to validate:', allSchemas.length);
                if (allSchemas.length > 0) {
                    console.log(`Validating ${allSchemas.length} schema(s)...`);
                    console.log('Trying HTML validation first...');
                    const htmlResult = await this.validator.validate(htmlContent);
                    console.log('HTML validation result:', htmlResult);
                    console.log('Trying individual schema validation...');
                    const schemaResults = [];
                    for (let i = 0; i < allSchemas.length; i++) {
                        const schemaResult = await this.validator.validate(allSchemas[i]);
                        console.log(`Schema ${i + 1} validation result:`, schemaResult);
                        schemaResults.push(schemaResult);
                    }
                    result = {
                        ...htmlResult,
                        individualSchemaResults: schemaResults,
                        totalSchemas: allSchemas.length
                    };
                }
                else {
                    console.log('No valid schemas found');
                    result = {
                        valid: false,
                        errors: ['No valid JSON-LD schemas found'],
                        warnings: [],
                        schema: undefined,
                        messages: []
                    };
                }
            }
            else {
                console.log('No JSON-LD found, validating HTML content...');
                result = await this.validator.validate(htmlContent);
            }
            console.log("Final validation result:", result);
            return {
                isValid: result.valid || false,
                errors: result.errors || [],
                warnings: result.warnings || [],
                schemaType: result.schemaType || undefined,
                extractedSchema: result.schema || undefined,
                messages: result.messages || []
            };
        }
        catch (error) {
            return {
                isValid: false,
                errors: [`Validation failed: ${error.message}`],
                warnings: [],
                schemaType: undefined,
                extractedSchema: undefined,
                messages: []
            };
        }
    }
    async validateWithSchemaOrgCompatible(url) {
        try {
            const response = await axios_1.default.get(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; SchemaValidator/1.0)'
                }
            });
            const htmlContent = response.data;
            const results = {
                jsonLdSchemas: [],
                microdataSchemas: [],
                rdfaSchemas: []
            };
            const jsonLdRegex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gs;
            const jsonLdMatches = [...htmlContent.matchAll(jsonLdRegex)];
            for (const match of jsonLdMatches) {
                try {
                    const jsonLdContent = match[1].trim();
                    const schemaData = JSON.parse(jsonLdContent);
                    results.jsonLdSchemas.push(schemaData);
                }
                catch (parseError) {
                    console.warn('Failed to parse JSON-LD:', parseError);
                }
            }
            const allSchemas = [...results.jsonLdSchemas];
            let validationResult;
            if (allSchemas.length > 0) {
                const validationPromises = allSchemas.map(schema => this.validator.validate(schema));
                const validationResults = await Promise.all(validationPromises);
                validationResult = {
                    valid: validationResults.every(r => r.valid),
                    errors: validationResults.flatMap(r => r.errors || []),
                    warnings: validationResults.flatMap(r => r.warnings || []),
                    schemaType: 'json-ld',
                    schema: allSchemas,
                    messages: validationResults.flatMap(r => r.messages || [])
                };
            }
            else {
                validationResult = {
                    valid: false,
                    errors: ['No structured data found on this page'],
                    warnings: [],
                    schemaType: undefined,
                    schema: undefined,
                    messages: []
                };
            }
            return {
                isValid: validationResult.valid || false,
                errors: validationResult.errors || [],
                warnings: validationResult.warnings || [],
                schemaType: validationResult.schemaType || undefined,
                extractedSchema: validationResult.schema || undefined,
                messages: validationResult.messages || []
            };
        }
        catch (error) {
            return {
                isValid: false,
                errors: [`Validation failed: ${error.message}`],
                warnings: [],
                schemaType: undefined,
                extractedSchema: undefined,
                messages: []
            };
        }
    }
    getHello() {
        return 'Hello World!';
    }
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AppService);
//# sourceMappingURL=app.service.js.map