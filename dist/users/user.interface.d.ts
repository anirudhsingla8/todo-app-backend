export interface User {
    id: string;
    username: string;
    email?: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
    lastLogin?: Date;
    isVerified: boolean;
    failedLoginAttempts: number;
    lockedUntil?: Date;
}
