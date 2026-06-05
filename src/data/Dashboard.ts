import type { InputData } from "../types/DashboardPage"

export const inputs: InputData[] = [{
    "id": "job-title",
    "label": "Title",
    "tag": "input",
    "type": "text",
    "placeholder": "Software Engineer"
}, {
    "id": "job-company",
    "label": "Company",
    "tag": "input",
    "type": "text",
    "placeholder": "Google"
}, {
    "id": "job-company-url",
    "label": "Company URL",
    "tag": "input",
    "type": "text",
    "placeholder": "https://www.linkedin.com/company/google"
}, {
    "id": "job-description",
    "label": "Description",
    "tag": "textarea",
    "type": "text",
}, {
    "id": "job-date-applied",
    "label": "Date Applied",
    "tag": "input",
    "type": "date"
}]