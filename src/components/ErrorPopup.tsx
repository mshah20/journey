type Props = {
    message: string;
}

const ErrorPopup = ({ message }: Props) => {
    return (
        <div className="z-10 animate-slideInOut bg-red-500/50 p-2 fixed top-4 right-4 w-[300px] text-center rounded-lg">
            <p>{message}</p>
        </div>
    )
}

export default ErrorPopup;