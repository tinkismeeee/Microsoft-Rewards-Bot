export declare class DataGenerator {
    generateEmail(customFirstName?: string, customLastName?: string): string;
    generatePassword(): string;
    generateBirthdate(): {
        day: number;
        month: number;
        year: number;
    };
    generateNames(email: string): {
        firstName: string;
        lastName: string;
    };
    private capitalize;
}
//# sourceMappingURL=DataGenerator.d.ts.map