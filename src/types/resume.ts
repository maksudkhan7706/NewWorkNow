export interface Resume {
  _id: string;
  userId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: string;
  isProcessed: boolean;
  parsedData?: {
    name?: string;
    email?: string;
    phone?: string;
    skills?: string[];
    experience?: number;
    education?: string[];
    workHistory?: any[];
  };
}

