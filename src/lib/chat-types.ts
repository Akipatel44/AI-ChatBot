export type MessageRole = "user" | "assistant";

export type ConversationTurn = {
  role: MessageRole;
  content: string;
};

export type ClientChatMessage = ConversationTurn & {
  id: string;
  createdAt: string;
  isError?: boolean;
};

export type ChatRequestBody = {
  message: string;
  history?: ConversationTurn[];
  mode?: "normal" | "context_only" | "qa";
};

export type ChatUsage = {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
};

export type ChatSuccessData = {
  reply: string;
  model: string;
  usage?: ChatUsage;
};

export type ChatApiResponse =
  | {
      status: "success";
      message: string;
      data: ChatSuccessData;
    }
  | {
      status: "error";
      message: string;
      data: null;
    };
