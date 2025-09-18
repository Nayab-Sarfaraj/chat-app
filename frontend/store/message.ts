import { api } from "@/lib/api";
import { create } from "zustand";

export interface IMessage {
  _id: string;
  message: string;
  senderId: string;
  recieverId: string;
  createdAt: Date | string;
}

export interface IMessageStore {
  loading: boolean;
  messages: IMessage[];
  error: null | string;
  fetchConversation: (recieverId: string) => Promise<void>;
  addMessage: (message: IMessage) => void;
  sendMessage: (recieverId: string, message: string) => Promise<void>;
}

export const useMessageStore = create<IMessageStore>((set, get) => ({
  loading: false,
  messages: [],
  error: null,

  fetchConversation: async (recieverId: string) => {
    try {
      set({ loading: true, error: null });
      const { data } = await api.get(`/message/${recieverId}`);
      console.log(data);
      set({ messages: data.data });
    } catch (error) {
      console.log("Error while fetching the messages", error);
      if (error instanceof Error) set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  sendMessage: async (recieverId: string, message: string) => {
    try {
      set({ loading: true, error: null });
      const { data } = await api.post(`/message/send/${recieverId}`, { message });
      console.log(data.data);
      const messages = get().messages;
      set({ messages: [...messages, data.data], loading: false });
    } catch (error) {
      console.log("Error while sending message", error);
      if (error instanceof Error) {
        set({ error: error.message });
      }
    }
  },

  addMessage: (message: IMessage) => {
    console.log("New message event");
    const messages = get().messages;
    set({ messages: [...messages, message] });
  },
}));
