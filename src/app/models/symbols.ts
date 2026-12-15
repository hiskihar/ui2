/** The symbol picker's rows of symbols (see SymbolPickerComponent). */
export const SYMBOL_ROWS: readonly (readonly string[])[] = [
    [...`.,'?!"-()`],
    [...'@/:_;+&%*'],
    [...'=<>£€$¥¤['],
    [...']{}\\~^`¡¿'],
    [...'§#|'],
];

/** How many columns a row of the picker is divided into. */
export const SYMBOL_COLUMNS = 9;

/** A cell of the picker: what it shows, what it types and how many columns wide it is. */
export interface SymbolCell {
    label: string;
    value: string;
    span: number;
}

/** The picker laid out in cells. The last row also has ␣ (space) and, if the field allows it, ↵ (new line). */
export function symbolGrid(allowNewline: boolean): SymbolCell[][] {
    const rows: SymbolCell[][] = SYMBOL_ROWS.map(row => row.map(char => ({ label: char, value: char, span: 1 })));
    const last = rows[rows.length - 1];
    last.push({ label: '␣', value: ' ', span: 1 });
    if (allowNewline) last.push({ label: '↵', value: '\n', span: 1 });
    return rows;
}
