/** A contact with no name is listed by its number. */
export function contactTitle(contact: Contact): string {
    return contact.name || contact.phone;
}

/** The number goes under the name; with no name it is the title already. */
export function contactSubtext(contact: Contact): string {
    return contact.name ? contact.phone : '';
}

/** The first name; contacts made without separate name parts have only `name`, which counts as the first name. */
export function contactFirstName(contact: Contact): string {
    return contact.firstName ?? contact.name;
}

export function contactLastName(contact: Contact): string {
    return contact.lastName ?? '';
}

export interface Contact {
    /** The whole name as listed: "First Last". */
    name: string;
    firstName?: string;
    lastName?: string;
    phone: string;
    /** Chance (0-1) that this person answers a call. */
    answerChance: number;
}
