type ChatHeaderProps = {
  title: string;
};

export default function ChatHeader({ title }: ChatHeaderProps) {
  return (
    <header>
      <h1>{title}</h1>
      <p>Your personal AI assistant</p>
    </header>
  );
}