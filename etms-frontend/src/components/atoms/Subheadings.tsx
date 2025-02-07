type SubHeadingProps = {
    subHeading: string;
};

function Subheadings({ subHeading }: SubHeadingProps) {
    return <h2 className="font-extrabold text-5xl">{subHeading}</h2>;
}

export default Subheadings;
