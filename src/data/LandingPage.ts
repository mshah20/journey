import type { FeatureData, StepData, FAQData } from '../types/LandingPage';

import { CheckCircleIcon, 
    RocketLaunchIcon, 
    FolderPlusIcon, 
    ChartBarSquareIcon
} from '@heroicons/react/24/outline';

import copyImg from "../media/copy.png";
import importImg from "../media/import.png";
import saveImg from "../media/save.png";



export const features: FeatureData[] = [{
    "title": "Quick and Easy",
    "desc": "Just input the job link from a compatible job board and watch all the information fill in seamlessly.",
    "icon": CheckCircleIcon
}, {
    "title": "Top Job Boards",
    "desc": "We currently support LinkedIn URLs with more to come!",
    "icon": RocketLaunchIcon
}, {
    "title": "Bookmark Company Boards",
    "desc": "Fancy a specific company? Add their job board for quick access.",
    "icon": FolderPlusIcon
}, {
    "title": "Growth Through Analysis",
    "desc": "View your detailed statistics, find any weaknesses, optimize your path.",
    "icon": ChartBarSquareIcon
}]

export const steps: StepData[] = [{
    "num": "1",
    "header": "Copy",
    "desc": "Copy the link of the job posting you want to save.",
    "img": copyImg
}, {
    "num": "2",
    "header": "Import",
    "desc": "Enter the link into Journey and press import.",
    "img": importImg
}, {
    "num": "3",
    "header": "Save",
    "desc": "View the autofilled job information and save.",
    "img": saveImg
}]

export const faq: FAQData[] = [{
    "q": "Why use Journey?",
    "a": "The most popular reasons to use Journey include: \n \u00A0\u00A0\u00A0\u00A0•\u00A0Viewing job postings after they've been deleted. \n \u00A0\u00A0\u00A0\u00A0•\u00A0Seeing how many applications you've submitted a certain day. \n \u00A0\u00A0\u00A0\u00A0•\u00A0Saving your favorite companies' job boards."
}, {
    "q": "Is there a mobile version available?",
    "a": "Not yet, however you can still access Journey through your web browser!"
}, {
    "q": "Is Journey free?",
    "a": "Yes Journey is free to use, all you need is an account."
}]