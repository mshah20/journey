export interface FeatureData {
    title: string;
    desc: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export interface StepData {
    num: string;
    header: string;
    desc: string;
    img: string;
}

export interface FAQData {
    q: string;
    a: string;
}