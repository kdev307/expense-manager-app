type Props = {
    error: string;
};

function Errors({ error }: Props) {
    return <p className="text-red-500 text-center">{error}</p>;
}

export default Errors;
