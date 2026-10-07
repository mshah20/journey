

type Props = {
    ques: string;
    ans: string;
}

const Question = ({ ques, ans }: Props) => {
    return (
        <div className="group min-h-26 max-w-200 p-4 flex items-center border border-gray-600/50 rounded-xl cursor-default
            hover:bg-gray-600/50 duration-300"
        >           
            <div className="w-full flex flex-col">
                <h1 className="min-w-[30%] font-bold text-2xl">{ques}</h1>
                <div className="w-[10%] h-1 mt-4 mb-2 bg-lime-300 rounded-full group-hover:w-[20%] duration-300" />
                <p className="text-gray-400 min-w-[70%] whitespace-pre-line">{ans}</p>
            </div>
            
        </div>
    )
}

export default Question;