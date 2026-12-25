export type Fortune = {
  id: string;
  number: number;
  title: string;
  category: "Bình tâm" | "Kiên nhẫn" | "Mở lòng";
  poem: readonly string[];
  interpretation: string;
  advice: string;
};

// Original, fictional verses written for LotusVerse.
export const fortuneSticks: readonly Fortune[] = [
  { id: "quiet-water", number: 1, title: "Mặt nước yên", category: "Bình tâm", poem: ["Gió qua mặt nước còn lay", "Đợi chiều lặng xuống, bóng mây hiện về"], interpretation: "Khi lòng đang xáo động, một khoảng lặng có thể giúp bạn nhìn rõ điều mình quan tâm.", advice: "Dành vài phút ngồi yên trước khi trả lời một chuyện khó." },
  { id: "young-shoot", number: 2, title: "Mầm tre non", category: "Kiên nhẫn", poem: ["Mầm tre nép dưới tầng mưa", "Rễ ôm đất ẩm, nắng chưa cần tìm"], interpretation: "Những việc chuẩn bị âm thầm cũng là một phần của tiến bộ.", advice: "Chọn một việc nhỏ có thể làm đều trong tuần này." },
  { id: "old-bridge", number: 3, title: "Qua cầu", category: "Mở lòng", poem: ["Cầu tre nối hai bờ xa", "Qua sông mới biết người ta cũng chờ"], interpretation: "Một lời hỏi han có thể giúp hai người hiểu cùng một chuyện theo cách khác.", advice: "Thử hỏi một người bạn họ đã nhìn việc ấy như thế nào." },
  { id: "lamp", number: 4, title: "Ngọn đèn nhỏ", category: "Bình tâm", poem: ["Một đèn soi đủ thềm nhà", "Bước qua bậc thấp rồi ta nhìn đường"], interpretation: "Bạn có thể bước tiếp dù chưa biết hết những gì phía trước.", advice: "Viết ra bước kế tiếp mình có thể thực hiện hôm nay." },
  { id: "rain", number: 5, title: "Mưa trước hiên", category: "Kiên nhẫn", poem: ["Mưa rơi đầy một vạt hiên", "Đất mềm mới nhận hạt miền cỏ xanh"], interpretation: "Một lần phải dừng lại có thể tạo thời gian để đổi cách làm.", advice: "Khi kế hoạch chậm lại, chọn một điều bạn có thể điều chỉnh." },
  { id: "tea", number: 6, title: "Chén trà ấm", category: "Mở lòng", poem: ["Chén trà còn ấm trong tay", "Nghe cho hết chuyện một ngày của nhau"], interpretation: "Sự hiện diện và lắng nghe có thể là cách quan tâm giản dị nhất.", advice: "Mời ai đó trò chuyện và dành thời gian nghe hết câu chuyện." },
  { id: "fallen-leaf", number: 7, title: "Lá rời cành", category: "Bình tâm", poem: ["Lá nghiêng theo gió qua sân", "Cành thôi níu lá, trời gần hơn xưa"], interpretation: "Buông một việc đã qua có thể giúp bạn dành sức cho việc đang cần mình.", advice: "Suy nghĩ xem mình có thể đặt xuống một kỳ vọng nào hôm nay." },
  { id: "stone-path", number: 8, title: "Lối đá", category: "Kiên nhẫn", poem: ["Đá xưa còn dấu chân mềm", "Đường thành từ những bước quen mỗi ngày"], interpretation: "Một thói quen nhỏ dễ giữ có thể hữu ích hơn một cam kết quá sức.", advice: "Thu nhỏ một mục tiêu đến mức bạn có thể bắt đầu ngay." },
  { id: "open-door", number: 9, title: "Cửa hé", category: "Mở lòng", poem: ["Cửa hé vừa đủ đón trời", "Nắng qua một thoáng, góc đời sáng thêm"], interpretation: "Bạn có thể thử một góc nhìn mới mà vẫn giữ được điều mình coi trọng.", advice: "Thử một cách làm khác trong việc nhỏ và quan sát kết quả." },
  { id: "lotus", number: 10, title: "Sen cuối ao", category: "Bình tâm", poem: ["Cuối ao một đóa sen lên", "Mỗi mùa nở một dáng riêng của mình"], interpretation: "So sánh nhịp sống của mình với người khác dễ làm bạn quên những gì đã làm được.", advice: "Ghi lại một điều bạn đã chăm chút trong tháng này." },
];
