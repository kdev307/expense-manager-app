type Props = {
    error: string;
};

function Errors({ error }: Props) {
    return (
        <p className="text-red-600 text-2xl font-bold text-center p-4">
            {error}
        </p>
    );
}

export default Errors;
