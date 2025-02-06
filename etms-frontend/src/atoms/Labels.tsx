interface LabelsProps {
    text: string;
}

function Labels({ text }: LabelsProps) {
    return <label>{text}</label>;
}

export default Labels;
