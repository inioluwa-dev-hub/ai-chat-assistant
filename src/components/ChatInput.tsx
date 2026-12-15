type ChatInputProps = {
  message: string;
  onChange: (value: string) => void;
  onSend: () => void;
};

export default function ChatInput({
  message,
  onChange,
  onSend,
}: ChatInputProps) {
  return (
    <div>
      <input
        type="text"
        placeholder="Ask me anything..."
        value={message}
        onChange={(e) => onChange(e.target.value)}
      />

      <button onClick={onSend}>Send</button>
    </div>
  );
}