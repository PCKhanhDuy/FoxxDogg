import { X } from 'lucide-react'
import { ROLES, ROLE_ORDER } from '../game/roles'
import { VERSION } from './Home'

/* Cách chơi + có gì mới. Mỗi lần thêm/sửa luật phải cập nhật ở đây. */

const CHANGELOG: { v: string; items: string[] }[] = [
  {
    v: '0.7',
    items: [
      'Logo mới: cái đầu nửa Chó Cỏ nửa Cáo in trên trăng, chữ FoxxDogg kiểu nhãn dán có tai cáo, tai chó trên hai chữ o',
      'Biểu tượng mới trên màn hình chính (Android, iPhone) và trên thanh tab trình duyệt',
      'Gửi link game qua Facebook, Zalo, Messenger giờ hiện ảnh giới thiệu',
    ],
  },
  {
    v: '0.6',
    items: [
      'Cài vào máy: thêm FoxxDogg ra màn hình chính như app, mở toàn màn hình, có biểu tượng riêng',
      'Mất mạng vẫn chơi với máy được (game cất sẵn trong máy sau lần mở đầu). Có bản mới thì sảnh hiện nút tải lại',
      'Điện thoại vào ván tự bật toàn màn hình và xoay ngang; iPhone có lời nhắc xoay máy. Bố cục gọn lại cho màn ngang, phòng họp chia hai cột',
      'Tạm dừng: nút ở góc phải hoặc phím P; chuyển app, nghe điện thoại thì game tự dừng',
      'Cài đặt (nút Máy & màn hình cũ): chọn độ nét (Tự động, Đẹp, Tiết kiệm pin 30 khung/giây), bật tắt rung, xem số khung hình. Chế độ Tự động thấy máy giật thì tự hạ độ nét',
      'Phông chữ nằm sẵn trong game, không tải từ ngoài nữa',
      'Vẽ lại toàn bộ tủ đồ cho đúng nét nhân vật: nón lá có vành tre và quai, mũ phớt lông vũ, mũ bảo hiểm có quai cài, kính râm bóng, khăn rằn ca rô có tua, áo mặc ôm thân, tay áo phủ chân trước. Đội nón thì tai cụp vào trong, đeo tai nghe thì tai dựng ra ngoài',
      'Sảnh gọn hơn: Tập chơi, Tủ đồ, Cách chơi, Cài đặt chung một khối; trong ván nút bản đồ không còn đè nút tạm dừng trên điện thoại',
      'Phòng họp: thẻ người chơi to hơn, xếp giữa bàn họp cho dễ chọn',
      'Bản đồ mới Chợ Quê: bến ghe bên kênh, hàng cá, hàng thịt, hàng vải, hàng rau dưới dù sọc, nhà lồng nhiều sạp che khuất, quán chè, tạp hoá, kho hàng, bãi xe và cổng chợ có cây đa, miếu Ông Địa, kẻng để gọi họp. 30 việc mới như chà sạp cá, xếp hũ mắm, nấu nồi chè, lau xe ba gác',
      '8 màu lông mới, có hoa văn: Vện, Đốm, Bò Sữa, Mè, Ba Màu, Mây (mặt nạ kiểu husky), Kem, Socola — tổng cộng 14 màu, ván 12 người không con nào trùng lông',
    ],
  },
  {
    v: '0.5',
    items: [
      'Bản đồ mới Trường Làng: 2 lớp học, thư viện, phòng nhạc, căn tin, kho dụng cụ, nhà xe, phòng y tế, phòng giáo viên, nhà vệ sinh và sân trường rộng có cột cờ, cây bàng, trống trường để gọi họp. Chọn bản đồ (hoặc ngẫu nhiên) ở Cài phòng',
      '26 việc ở trường, có trò mới: lau bảng, nhặt phấn, nhặt giấy vụn, xếp vở, xếp tủ thuốc, lên dây đàn, kéo cờ, pha trà',
      'Ba vai Chó mới: Chó Thợ Săn (súng 1 viên), Chó Nghe Lén (gắn máy nghe lén), Chó Bảo Vệ (lá chắn làm Cáo bật ngược)',
      'Tủ đồ: 24 món nón, kính, khăn, áo. Tủ đồ ban đầu có 8 món, 16 món còn lại mở khoá dần theo thành tích. Bot cũng mặc đồ cho vui mắt',
      'Tiếng nền theo từng loại phòng, trường có tiếng đàn lạc phím',
    ],
  },
  {
    v: '0.4',
    items: [
      'Sáu vai mới: Chó Canh Cửa (khoá cửa gần nhất 8 giây), Chó Báo Thức (bị cắn là hú lên, cả nhà biết phòng), Chó Thám Tử (lúc họp soi đường đi của 1 người), Cáo Tàng Hình (vô hình 8 giây), Cáo Gài Bẫy (bẫy làm đứng im 3 giây), Cáo Giấu Xác (kéo xác xuống hang)',
      'Hai vai Phe Lẻ mới: Quạ (đoán trúng Cáo lúc họp là thắng, trật là bay mất) và Heo Ỉn (có người thương, sống chết có nhau)',
      'Cáo có thêm 3 chiêu phá: Khoá cửa một phòng 10 giây, Vỡ ống nước (2 người khoá 2 van gần như cùng lúc), Cháy bếp (dập trong 40 giây) — để lâu là Cáo thắng',
      'Cảm giác chơi: vết cào và rung màn hình khi có người bị cắn, bị đuổi thì văng ra khỏi cửa, trồi lên khỏi hang, sao quay khi dính bẫy, mũi tên dưới chân chỉ việc gần nhất',
      'Nhạc nền lúc chơi và lúc họp, tiếng bước chân theo loại sàn, tiếng riêng từng phòng (nước nhỏ giọt, đồng hồ, chim hót…). Nút loa mở bảng chỉnh nhạc và hiệu ứng riêng',
      'Điện thoại rung khi bạn bị cắn, khi có họp hoặc báo động',
      'Bảng tổng kết cuối ván: ai vai gì, cắn mấy người, diễn biến theo giờ, ai bầu ai từng buổi họp',
      'Chơi thử có hướng dẫn ở sảnh: 6 bài ngắn từ đi lại tới bỏ phiếu đuổi Cáo',
    ],
  },
  {
    v: '0.3',
    items: [
      'Vai đặc biệt (bật/tắt trong Cài phòng): Chó Nghiệp Vụ được bắt người, Chó Đánh Hơi ngửi xác ra hai nghi phạm, Cáo Hoá Trang đội lốt người khác',
      'Hang Cáo: 11 cái hang chia 3 mạng, Cáo và Chồn chui từ hang này ló ra hang kế bên. Bị thấy chui là lộ ngay',
      'Có âm thanh: cắn, báo, chuông, cúp điện, chui hang, xong việc, thắng thua. Nút loa ở góc phải để tắt',
      'Bot biết dùng chiêu mới: đuổi bắt kẻ cắn, khai mùi trong cuộc họp, đội lốt trước khi cắn, chui hang chạy trốn',
    ],
  },
  {
    v: '0.2',
    items: [
      'Đổi tên game thành FoxxDogg',
      'Bản đồ mới: Nhà Ông Bảy — 13 phòng trong nhà, rộng gấp đôi, tường chắn tầm nhìn',
      '26 việc nhà, mỗi việc là một trò chơi nhỏ: chà, nối dây, tưới, nhặt, phân loại, canh nhịp, gạt công tắc',
      'Cáo có chiêu Cúp điện: Chó gần như mù cho tới khi ai đó bật cầu dao ở Nhà Kho',
      'Bản đồ thu nhỏ (nút góc phải hoặc phím M)',
      'Nhịp chậm lại: đi chậm hơn, hồi cắn 30 giây, bàn và bỏ phiếu mỗi phần 30 giây',
    ],
  },
  {
    v: '0.1',
    items: [
      'Bản đồ đầu tiên (ngoài trời): 9 khu, 18 việc, 3 ổ rơm',
      'Ba phe: Chó Cỏ, Cáo và Phe Lẻ (Gà Mái, Mèo Mướp, Chồn)',
      'Chơi với máy 6–12 người, bot biết làm việc, rình cắn, tố nhau khi họp',
      'Cáo cắn thì lộ nguyên hình 1 giây — ai đứng gần sẽ thấy',
    ],
  },
]

export function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div className="sheet" onClick={onClose}>
      <div className="sheet__card howto" onClick={(e) => e.stopPropagation()}>
        <header className="sheet__head">
          <div>
            <h2>Cách chơi</h2>
            <p>Bản {VERSION}</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={20} />
          </button>
        </header>
        <div className="sheet__body">
          <section>
            <h3>Ba phe trong nhà</h3>
            <dl className="rules">
              {ROLE_ORDER.map((r) => (
                <div key={r} className={`rules__row rules__row--${ROLES[r].team}`}>
                  <dt>
                    {ROLES[r].name}
                    <small>{ROLES[r].short}</small>
                  </dt>
                  <dd>{ROLES[r].goal}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>Trong ván</h3>
            <ul className="bullets">
              <li>Ba bản đồ, chọn ở Cài phòng: <b>Nhà Ông Bảy</b> (13 phòng, nhiều góc khuất), <b>Trường Làng</b> (sân trường rộng ít chỗ núp, hai dãy lớp, gọi họp bằng trống trường) và <b>Chợ Quê</b> (nhà lồng nhiều sạp che khuất, cổng chợ trống trải, gọi họp bằng kẻng).</li>
              <li>Ai trông cũng là Chó Cỏ. Cáo và Phe Lẻ trà trộn, có danh sách việc giả để làm bộ.</li>
              <li>Đứng ở chỗ có vòng vàng, bấm <b>Làm</b> để mở trò chơi nhỏ của việc đó. Làm xong là thanh việc nhà nhích lên.</li>
              <li>Cáo và Phe Lẻ chỉ làm bộ: giữ nút <b>Làm</b> tới khi đầy vòng, không tính vào thanh chung. Gà Mái giữ nút để ấp ổ rơm.</li>
              <li>Thấy xác thì bấm <b>Báo</b>. Tới chỗ gọi họp để họp khẩn: chuông trên bàn trà Phòng Khách (Nhà Ông Bảy), trống trường giữa sân (Trường Làng) hoặc kẻng ở Cổng Chợ (Chợ Quê).</li>
              <li>Tầm nhìn có hạn và tường chắn mắt — phòng bên cạnh là tối thui.</li>
              <li>Cáo và Chồn đứng ở miệng hang bấm <b>Chui hang</b> để ló ra hang kế tiếp cùng mạng. Có ai đứng nhìn thấy là lộ tẩy.</li>
              <li>Vai đặc biệt có nút chiêu riêng: <b>Bắt</b> (Chó Nghiệp Vụ, hồi 30 giây), <b>Đánh hơi</b> (Chó Đánh Hơi, đứng cạnh xác), <b>Hoá trang</b> (Cáo Hoá Trang, đội lốt người đứng gần 25 giây, hồi 35 giây).</li>
              <li>Vai mới có nút chiêu: <b>Khoá cửa</b> (Chó Canh Cửa, khoá cửa gần nhất 8 giây, hồi 30 giây), <b>Tàng hình</b> (Cáo Tàng Hình, 8 giây, hồi 35 giây — cắn lúc vô hình thì không ai thấy), <b>Gài bẫy</b> (Cáo Gài Bẫy, tối đa 2 bẫy, chỉ phe Cáo thấy, giẫm phải đứng im 3 giây), <b>Giấu xác</b> (Cáo Giấu Xác, kéo xác gần đó xuống hang, hồi 30 giây).</li>
              <li><b>Bắn</b> (Chó Thợ Săn): 1 viên đạn cả ván, bắn người gần nhất trong tầm mắt (tên hiện dưới nút). Tiếng súng vang cả nhà. Bắn trúng Cáo hay Chồn là ngon; bắn nhầm thì cả nhà biết bạn là Thợ Săn.</li>
              <li><b>Nghe lén</b> (Chó Nghe Lén, hồi 25 giây): gắn máy ở phòng đang đứng, mỗi lúc một máy. Máy ghi tên ai đi vào (đội lốt thì ghi tên cái lốt, tàng hình thì không nghe ra) và tiếng cắn, tiếng súng, tiếng chui hang. Có tiếng cắn là báo ngay, lúc họp xem lại cả danh sách.</li>
              <li><b>Che chắn</b> (Chó Bảo Vệ): che cho người đứng sát bên 30 giây, xong hồi 25 giây. Cáo cắn trúng người được che thì bị bật ra, lộ nguyên hình, mất lốt và phải chờ hồi cắn lại từ đầu. Họp là lá chắn tắt.</li>
              <li>Chó Báo Thức bị cắn thì hú lên: cả nhà biết phòng có chuyện. Heo Ỉn bị cắn hay bị đuổi thì người thương cũng gục theo, và ngược lại.</li>
              <li>Cáo bấm <b>Phá</b> (phím R, hồi 45 giây) rồi chọn một trong bốn chiêu. Mỗi lúc chỉ một chiêu chạy, và họp là mọi thứ trở lại bình thường:</li>
              <li><b>Cúp điện</b>: tầm nhìn còn một chút. Ra cầu dao (Nhà Kho / Kho Dụng Cụ / Kho Hàng) giữ <b>Làm</b> 3 giây, không thì 50 giây sau tự có điện.</li>
              <li><b>Khoá cửa</b>: Cáo chọn một phòng, mọi cửa của phòng đó khoá 10 giây.</li>
              <li><b>Vỡ ống nước</b>: hai van ở Phòng Tắm + Phòng Giặt (Nhà Ông Bảy) hoặc Nhà Vệ Sinh + Phòng Y Tế (Trường Làng) hoặc Hàng Cá + Nhà Vệ Sinh (Chợ Quê). Giữ <b>Làm</b> 2 giây ở mỗi van, hai van phải khoá cách nhau không quá 8 giây. Quá 45 giây là Cáo thắng.</li>
              <li><b>Cháy bếp</b>: giữ <b>Làm</b> 4 giây ở bếp (Nhà Bếp / Căn Tin / bếp than Quán Chè). Quá 40 giây là Cáo thắng. Lúc ống vỡ hay bếp cháy thì không gọi họp được.</li>
              <li>Chết rồi thành hồn ma: Chó vẫn làm việc giúp nhà được.</li>
            </ul>
          </section>
          <section>
            <h3>Họp gia đình</h3>
            <ul className="bullets">
              <li>Bàn trước, bỏ phiếu sau. Gõ tên ai đó trong khung chat là cả nhà để ý người đó.</li>
              <li>Nhiều phiếu nhất bị đuổi. Hoà phiếu hoặc nhiều người bỏ qua thì không ai đi.</li>
              <li>Chó Thám Tử bấm <b>Soi</b> rồi chạm một người: thấy người đó đi qua những phòng nào từ buổi họp trước. Mỗi buổi soi một lần.</li>
              <li>Quạ bấm <b>Đoán</b>, chọn 2 người (ván 1 Cáo thì chọn 1). Trúng hết là Quạ thắng ngay, trật là Quạ gục. Cả ván chỉ đoán một lần.</li>
            </ul>
          </section>
          <section>
            <h3>Điều khiển</h3>
            <ul className="bullets">
              <li>Điện thoại: chạm giữ nửa trái màn hình để đi, nút bên phải để làm việc. Nút bản đồ ở góc phải.</li>
              <li>Điện thoại nên chơi nằm ngang: vào ván là game bật toàn màn hình và xoay ngang (iPhone thì nhắc xoay máy). Muốn chơi dọc thì bấm "Chơi dọc luôn" hoặc tắt trong <b>Cài đặt</b>.</li>
              <li>Nút tạm dừng ở góc phải trên. Nghe điện thoại hay chuyển sang app khác thì game tự dừng, bot đứng im chờ bạn.</li>
              <li><b>Cài vào máy</b> ở sảnh: game nằm trên màn hình chính như app, mở toàn màn hình. Đã mở một lần thì lúc mất mạng vẫn chơi với máy được. iPhone thì cài qua Safari: Chia sẻ, Thêm vào MH chính.</li>
              <li>Máy nóng hay giật: vào <b>Cài đặt</b> chọn độ nét <b>Tiết kiệm pin</b>. Để <b>Tự động</b> thì game tự hạ độ nét khi thấy máy đuối.</li>
              <li>Máy tính: WASD hoặc phím mũi tên · E/Space làm việc, báo, gọi họp · Q cắn · R mở menu phá · F dùng chiêu · V chui hang · M bản đồ · P tạm dừng · Esc đóng trò chơi nhỏ.</li>
              <li>Nút loa góc phải: bật tắt tiếng, chỉnh riêng nhạc nền và hiệu ứng.</li>
              <li><b>Tủ đồ</b> ở sảnh: nón, kính, khăn, áo cho chú chó của bạn. Có sẵn vài món, còn lại mở khoá khi chơi (chơi đủ ván, thắng, làm việc, báo xác, đuổi trúng Cáo…). Cáo đội lốt ai thì mặc luôn đồ người đó.</li>
              <li>Mới chơi lần đầu? Ở sảnh bấm <b>Tập chơi</b>.</li>
            </ul>
          </section>
          <section>
            <h3>Có gì mới</h3>
            {CHANGELOG.map((c) => (
              <div key={c.v} className="changelog">
                <b>Bản {c.v}</b>
                <ul className="bullets">
                  {c.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}
