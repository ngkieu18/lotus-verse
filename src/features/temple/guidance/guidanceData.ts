export const guidanceAnswers = [
  "Hãy cho mình thêm thời gian để nhìn rõ điều quan trọng.",
  "Một cuộc trò chuyện chân thành có thể mở ra góc nhìn mới.",
  "Bước nhỏ có thể điều chỉnh cũng là một khởi đầu tốt.",
  "Thử cân nhắc điều bạn muốn gìn giữ lâu dài.",
  "Bạn có thể tìm thêm thông tin trước khi quyết định.",
  "Hãy lắng nghe cảm nhận và kiểm tra nó bằng thực tế.",
  "Chọn điều phù hợp với giá trị bạn muốn sống theo.",
  "Thử viết ra các lựa chọn và hệ quả của chúng.",
  "Bạn không cần giải quyết mọi thứ trong cùng một ngày.",
  "Một người đáng tin có thể giúp bạn soi rõ lựa chọn.",
  "Hãy để ý lựa chọn nào tạo thêm không gian phát triển.",
  "Bắt đầu từ điều mình kiểm soát được hôm nay.",
] as const;

export function chooseGuidanceAnswer(random: () => number = Math.random): string {
  const index = Math.min(guidanceAnswers.length - 1, Math.floor(random() * guidanceAnswers.length));
  return guidanceAnswers[index];
}
