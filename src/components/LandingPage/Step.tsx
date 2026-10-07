

type Props = {
    num: string;
    header: string;
    desc: string;
    img: string;
}

const Step = ({ num, header, desc, img }: Props) => {
    return (
        <div className="group min-h-40 md:min-h-120 md:w-80 px-4 pt-4 grid grid-rows-3 gap-4 border border-gray-600/50 rounded-xl cursor-default
            hover:bg-gray-600/50 duration-300"
        >
            <div className="self-start grid row-span-1">
                <h1 className="flex items-center justify-center aspect-square w-10 font-bold text-2xl text-lime-300 rounded-full border-3 border-lime-300
                    group-hover:bg-lime-300 group-hover:text-gray-600 duration-300"
                >
                    {num}
                </h1>

                <h2 className="font-bold text-2xl mt-2">{header}</h2>
                <p className="text-gray-400 mt-2">{desc}</p>
            </div>            
            
            
            {/* <div className="w-full h-full bg-red-600 grid row-span-2"></div> */}
            
            <img src={img} className="w-full h-full rounded-t-xl grid row-span-2" />
            
        </div>
    )
}

export default Step;