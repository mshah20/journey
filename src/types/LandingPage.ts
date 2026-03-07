export interface Feature {
    title: string;
    desc: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export interface Step {
    num: string;
    desc: string;
    img: string;
}

export interface FAQ {
    q: string;
    a: string;
}