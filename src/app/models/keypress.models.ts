export type PhoneKey =
    'option'  |
    'accept'  |
    'back'    |
    'decline' |
    'up'      |
    'left'    |
    'select'  |
    'right'   |
    'down'    |
    '1' | '2' | '3' |
    '4' | '5' | '6' |
    '7' | '8' | '9' |
    '*' | '0' | '#'
;

export interface KeyEvent {
    id: PhoneKey;
    isLongPress: boolean;
    timestamp: number;
}