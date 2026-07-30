import type { InputData } from "../types/DashboardPage"

export const inputs: InputData[] = [{
    "id": "board-company",
    "label": "Company",
    "tag": "input",
    "type": "text",
    "placeholder": "Google",
    "isRequired": true
}, {
    "id": "board-url",
    "label": "URL",
    "tag": "input",
    "type": "text",
    "placeholder": "https://www.google.com/about/careers",
    "isRequired": true
}]