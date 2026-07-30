export interface InputData {
    id: string;
    label: string;
    tag: "input" | "textarea";
    type: "text" | "date";
    placeholder?: string;
    isRequired: boolean;
}

export interface InputProps {
    tag: "input";
    type: "text" | "date";
    value: string;
    setValue: (v: string) => void;
    placeholder?: string;
    id: string;
    label: string;
    isRequired: boolean;
}

export interface TextAreaProps {
    tag: "textarea";
    value: string;
    setValue: (v: string) => void;
    placeholder?: string;
    id: string;
    label: string;
}