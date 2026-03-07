

type Props = {
    num: string;
    desc: string;
    img: string;
}

const Step = ({ num, desc, img }: Props) => {
    return (
        <div className="group min-h-40 md:min-h-26 pr-4 flex gap-4 items-center border border-gray-600/50 rounded-xl
            hover:bg-gray-600/50 duration-300">
            <img src={img} className="rounded-l-xl" />
            <div className="flex flex-col gap-3">
                <h1 className="flex items-center justify-center aspect-square w-min font-bold text-2xl text-lime-300 rounded-full border-3 border-lime-300
                    group-hover:bg-lime-300 group-hover:text-gray-600 duration-300"
                >
                    {num}
                </h1>
                <p className="text-gray-400">{desc}</p>
            </div>
        </div>
    )
}

export default Step;