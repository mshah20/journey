import type { InputProps, TextAreaProps } from "../../types/DashboardPage";
import DOMPurify from "dompurify";

type Props = InputProps | TextAreaProps;

const ModalInput = (props: Props) => {
    if (props.tag === "input") {
        const { id, label, type, value, setValue, placeholder, isRequired } = props;

        return (
            <div className="mt-6 grid grid-cols-7 items-center">
                <label htmlFor={id}
                    className="col-span-1"
                >
                    {label}{isRequired ? ' *' : ''}
                </label>
                <input id={id} 
                    type={type}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className={`${(!value && isRequired) ? ' border-red-400/70' : ' border-white/50 outline-none'} 
                        col-span-6 border p-2 rounded-md`
                    }
                    placeholder={placeholder}
                />
            </div>
        )
    }

    if (props.tag === "textarea") {
        const { id, label, value, setValue, placeholder } = props;

        return (
            <div className="mt-6 grid grid-cols-7 items-center">
                <label htmlFor={id}
                    className="col-span-1"
                >
                    {label}
                </label>
                <textarea id={id} 
                    value={DOMPurify.sanitize(value)}
                    onChange={(e) => setValue(DOMPurify.sanitize(e.target.value))}
                    className="col-span-6 h-64 border border-white/50 outline-none p-2 rounded-md"
                    placeholder={placeholder}
                />
            </div>
        )
    }
}

export default ModalInput;