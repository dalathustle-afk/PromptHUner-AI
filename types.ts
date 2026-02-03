export enum PromptCategory {
  CreativeWriting = 'Viết Sáng Tạo',
  CodingEngineering = 'Lập Trình & Kỹ Thuật',
  BusinessMarketing = 'Kinh Doanh & Marketing',
  ArtDesign = 'Nghệ Thuật & Thiết Kế',
  VideoProduction = 'Sản Xuất Video',
  EducationLearning = 'Giáo Dục & Học Tập',
  Productivity = 'Năng Suất',
  Other = 'Khác'
}

export interface PromptItem {
  id: string;
  title: string;
  content: string;
  category: PromptCategory;
  tags: string[];
  source?: string;
  dateAdded: number; // timestamp
  isFavorite: boolean;
}

export interface GenerationConfig {
  aspectRatio?: string;
  resolution?: string;
}