export enum PhoneKey {
    Option  = 'option',
    Accept  = 'accept',
    Back    = 'back',
    Decline = 'decline',
    Up     = 'up',
    Left   = 'left',
    Select = 'select',
    Right  = 'right',
    Down   = 'down',
    Num1 = '1', Num2 = '2', Num3 = '3',
    Num4 = '4', Num5 = '5', Num6 = '6',
    Num7 = '7', Num8 = '8', Num9 = '9',
    Star = '*', Zero = '0', Hash = '#',
}

export interface KeyEvent {
    id: PhoneKey;
    isLongPress: boolean;
    timestamp: number;
}