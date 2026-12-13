export interface Contact {
    name: string;
    phone: string;
    /** Chance (0-1) that this person answers a call. */
    answerChance: number;
}
