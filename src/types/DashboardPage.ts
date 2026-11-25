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

export type ApplicationStatus = "applied" | "rejected" | "offered" | "accepted";

export interface Application {
    id: string;
    uid: string;
    jobBoard: string;
    jobURL: string;
    title: string;
    company: string;
    companyURL: string;
    description: string;
    date: string;
    status: ApplicationStatus;
    timestamp?: unknown;
}

export interface ApplicationStats {
    total: number;
    applied: number;
    rejected: number;
    offered: number;
    accepted: number;
}