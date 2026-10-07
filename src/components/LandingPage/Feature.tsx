

type Props = {
    title: string;
    desc: string;
    offset: number;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const Feature = ({ title, desc, offset, icon: Icon }: Props) => {
    return (
        <div className="min-h-26 max-w-180 p-4 flex items-center border border-gray-600/50 rounded-xl cursor-default
            hover:bg-gray-600/50 duration-300
            ml-0 md:ml-(--offset)"
            style={{ "--offset": `-${offset}px` } as React.CSSProperties}
        >   
            <Icon className="min-h-8 max-w-8 m-6 text-lime-300"/>

            <div className="flex flex-col gap-1">
                <h1 className="font-bold text-2xl">{title}</h1>
                <p className="text-gray-400">{desc}</p>
            </div>
            
        </div>
    )
}

export default Feature;