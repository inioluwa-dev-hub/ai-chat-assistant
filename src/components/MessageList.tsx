type MessageListProps = {
  messages: string[];
};

export default function MessageList({ messages }: MessageListProps) {
  return (
    <div>
      {messages.map((message, index) => (
        <p key={index}>{message}</p>
      ))}
    </div>
  );
}