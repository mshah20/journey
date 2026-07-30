import type { InputData } from "../types/DashboardPage"

export const inputs: InputData[] = [{
    "id": "job-title",
    "label": "Title",
    "tag": "input",
    "type": "text",
    "placeholder": "Software Engineer",
    "isRequired": true
}, {
    "id": "job-company",
    "label": "Company",
    "tag": "input",
    "type": "text",
    "placeholder": "Google",
    "isRequired": true
}, {
    "id": "job-company-url",
    "label": "Company URL",
    "tag": "input",
    "type": "text",
    "placeholder": "https://www.linkedin.com/company/google",
    "isRequired": false
}, {
    "id": "job-description",
    "label": "Description",
    "tag": "textarea",
    "type": "text",
    "isRequired": false
}, {
    "id": "job-date-applied",
    "label": "Date Applied",
    "tag": "input",
    "type": "date",
    "isRequired": true
}]