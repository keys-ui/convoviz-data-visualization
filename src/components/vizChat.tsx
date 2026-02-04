import { useEffect, useRef, useState } from "react";
import { IDataset } from "../interface";
import { IMessage } from "../services/llm";
import { getValidVegaSpec } from "../utils";
import ReactVega from "./react-vega";
import { HandThumbDownIcon, HandThumbUpIcon, TrashIcon, UserIcon } from "@heroicons/react/20/solid";
import { CpuChipIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import html2canvas from "html2canvas"; 
import DataTable from "./datasetCreation/dataTable";
import "prismjs/themes/prism.css"; 
import "prismjs/themes/prism.css"; // For code syntax highlighting
import Editor from "react-simple-code-editor"; // Code editor library
import Prism from "prismjs"; // Syntax highlighting

interface VizChatProps {
    messages: IMessage[];
    dataset: IDataset;
    onDelete?: (message: IMessage, mIndex: number) => void;
    onUserFeedback?: (messagePair: IMessage[], mIndex: number, action: string) => void;
}

const VizChat: React.FC<VizChatProps> = ({ messages, dataset, onDelete, onUserFeedback }) => {
    const container = useRef<HTMLDivElement>(null);
    const [editedSpecs, setEditedSpecs] = useState<{ [key: number]: string }>({});
    useEffect(() => {
        if (container.current) {
            container.current.scrollTop = container.current.scrollHeight;
        }
    }, [messages]);
    const downloadPlot = async (index: number) => {
        const plotContainer = document.getElementById(`plot-${index}`);
        if (plotContainer) {
            const canvas = await html2canvas(plotContainer);
            const link = document.createElement("a");
            link.download = `visualization-${index}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
        }
    };
    const renderVega = (specString: string, index: number) => {
        try {
            const spec = JSON.parse(specString); // Parse the updated spec
            return <ReactVega spec={spec} data={dataset.dataSource ?? []} />;
        } catch (error) {
            return <p className="text-red-500">Invalid Vega specification: {error.message}</p>;
        }
    };
    const noOpHighlight = (code: string) => code;
    return (
        <div className="border-2 border-zinc-100 dark:border-zinc-800 overflow-y-auto" ref={container} style={{ maxHeight: "80vh" }}>
            {messages.map((message, index) => {
                if (message.role === "assistant") {
                    const spec = getValidVegaSpec(message.content, dataset);
                    const initialSpec = spec ? JSON.stringify(spec, null, 2) : "";

                    return (
                        <div className="p-4 flex flex-col justify-top" key={index}>
                            <div className="flex flex-col mb-4">
                                {/* Code Editor */}
                                <Editor
                                    value={editedSpecs[index] ?? initialSpec}
                                    onValueChange={(code) => setEditedSpecs((prev) => ({ ...prev, [index]: code }))}
                                    highlight={noOpHighlight} // Pass the no-op function
                                    padding={10}
                                    style={{
                                        fontFamily: '"Fira code", "Fira Mono", monospace',
                                        fontSize: 14,
                                        border: "1px solid #ccc",
                                        borderRadius: "5px",
                                        marginBottom: "10px",
                                        backgroundColor: "#f9f9f9",
                                        overflow: "auto",
                                    }}
                                />
                            </div>

                            <div className="flex items-start">
                                {/* Visualization */}
                                <div className="grow pl-8 mb-4" id={`plot-${index}`} style={{ flex: 1 }}>
                                    <div className="border border-gray-300 p-2 rounded-md">
                                        {renderVega(editedSpecs[index] ?? initialSpec, index)}
                                    </div>
                                </div>

                                {/* Icons */}
                                <div className="flex flex-col gap-4 ml-4 items-center">
                                    <HandThumbUpIcon
                                        className="w-6 text-gray-500 dark:text-gray-300 cursor-pointer hover:scale-125"
                                        onClick={() => {
                                            onUserFeedback &&
                                                onUserFeedback([messages[index - 1], message], index, "like");
                                        }}
                                    />
                                    <HandThumbDownIcon
                                        className="w-6 text-gray-500 dark:text-gray-300 cursor-pointer hover:scale-125"
                                        onClick={() => {
                                            onUserFeedback &&
                                                onUserFeedback([messages[index - 1], message], index, "dislike");
                                        }}
                                    />
                                    <TrashIcon
                                        className="w-6 text-gray-500 dark:text-gray-300 cursor-pointer hover:scale-125"
                                        onClick={() => {
                                            onDelete && onDelete(message, index);
                                        }}
                                    />
                                    <ArrowDownTrayIcon
                                        className="w-6 text-gray-500 dark:text-gray-300 cursor-pointer hover:scale-125"
                                        onClick={() => downloadPlot(index)}
                                    />
                                </div>
                            </div>
                        </div>
                    );
                }
                return (
                    <div className="p-4 bg-zinc-100 dark:bg-zinc-800 flex" key={index}>
                        <div className="grow-0">
                            <div className="inline-block h-10 w-10 rounded-full mx-4 bg-green-500 text-white flex items-center justify-center">
                                <UserIcon className="w-6" />
                            </div>
                        </div>
                        <div className="grow pl-8">
                            <p>{message.content}</p>
                        </div>
                        <div className="float-right">
                            <TrashIcon
                                className="w-4 text-gray-500 dark:text-gray-300 cursor-pointer hover:scale-125"
                                onClick={() => {
                                    onDelete && onDelete(message, index);
                                }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default VizChat;
