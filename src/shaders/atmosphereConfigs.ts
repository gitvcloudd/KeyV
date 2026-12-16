import { BookRecord, LandscapeId, LightingPresetId, WeatherPresetId } from '../types/keyv';

export type Rgb3 = [number, number, number];

function hexRgb(hex: string): Rgb3 {
  const clean = hex.replace('#', '').trim();
  const num = parseInt(clean || 'F5F7FA', 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export interface LightingPresetSpec {
  id: LightingPresetId;
  shortLabel: string;
  label: string;
  desc: string;
  orbCss: string;
  isNight: number;
  duskFactor: number;
  lightFromRight: boolean;
  shadowDx: number;
  sunPosDesktop: [number, number];
  sunPosMobile: [number, number];
  skyZenithHex: string;
  skyMidHex: string;
  skyHorizonHex: string;
  canvasHex: string;
  skyZenith: Rgb3;
  skyMid: Rgb3;
  skyHorizon: Rgb3;
  sunColor: Rgb3;
  landFar: Rgb3;
  landMid: Rgb3;
  landNear: Rgb3;
  mistColor: Rgb3;
  beaconColor: Rgb3;
  canvasColor: Rgb3;
}

export const LIGHTING_ORDER: LightingPresetId[] = ['morning', 'noon', 'golden', 'sunset', 'night'];

/**
 * 5 Unified Atmospheric Lighting Presets with Museum-Grade Neutral Canvas Dissolve (`v6.0`):
 * - Hero sky keeps vivid morning/noon/golden/sunset/night color grading.
 * - Bottom of Section 1 dissolves via Mie warm-mist Bezier curve into Museum Neutral White (`HSB S <= 1.6%`)
 *   so the 30-book Archive Gallery & secondary pages stay crisp, neutral, and museum-accurate.
 */
export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPresetSpec> = {
  morning: {
    id: 'morning', shortLabel: 'Nắng sớm', label: 'Nắng Sớm Trong (Vàng kem nhạt)',
    desc: 'Trời lam sớm trong trẻo & nền giấy sương 6500K',
    orbCss: 'linear-gradient(135deg, #84BDF8 0%, #FFF2B8 100%)',
    isNight: 0, duskFactor: 0.08, lightFromRight: false, shadowDx: 22,
    sunPosDesktop: [0.115, 0.74], sunPosMobile: [0.21, 0.86],
    skyZenithHex: '#76A6BC', skyMidHex: '#D2E3E2', skyHorizonHex: '#FBE3C1', canvasHex: '#F5F7FA',
    skyZenith: hexRgb('#76A6BC'), skyMid: hexRgb('#D2E3E2'), skyHorizon: hexRgb('#FBE3C1'),
    sunColor: hexRgb('#FFF9DE'), landFar: hexRgb('#99B4A9'), landMid: hexRgb('#537F7E'),
    landNear: hexRgb('#163F48'), mistColor: hexRgb('#F7F5EA'), beaconColor: hexRgb('#FFE69E'),
    canvasColor: hexRgb('#F5F7FA')
  },
  noon: {
    id: 'noon', shortLabel: 'Nắng trưa', label: 'Nắng To Rực Rỡ (Vàng tươi)',
    desc: 'Nắng vàng tươi chiếu cao & nền giấy bảo tàng 5500K',
    orbCss: 'linear-gradient(135deg, #5AB0F2 0%, #FFCF38 85%)',
    isNight: 0, duskFactor: 0.04, lightFromRight: false, shadowDx: 10,
    sunPosDesktop: [0.23, 0.86], sunPosMobile: [0.31, 0.842],
    skyZenithHex: '#60A2DC', skyMidHex: '#B9DCFA', skyHorizonHex: '#F8E9BD', canvasHex: '#F9F8F4',
    skyZenith: hexRgb('#60A2DC'), skyMid: hexRgb('#B9DCFA'), skyHorizon: hexRgb('#F8E9BD'),
    sunColor: hexRgb('#FFD54F'), landFar: hexRgb('#7FA5C4'), landMid: hexRgb('#4F7596'),
    landNear: hexRgb('#263F5B'), mistColor: hexRgb('#FFF7E0'), beaconColor: hexRgb('#FFE07D'),
    canvasColor: hexRgb('#F9F8F4')
  },
  golden: {
    id: 'golden', shortLabel: 'Nắng chiều', label: 'Nắng Chiều Hổ Phách (Vàng ấm)',
    desc: 'Ánh chiều mật ong ấm áp & nền thạch cao ấm 4800K',
    orbCss: 'linear-gradient(135deg, #8EA5C4 0%, #FFA538 100%)',
    isNight: 0, duskFactor: 0.56, lightFromRight: true, shadowDx: -18,
    sunPosDesktop: [0.883, 0.73], sunPosMobile: [0.81, 0.833],
    skyZenithHex: '#829EBD', skyMidHex: '#E5D4BE', skyHorizonHex: '#FFBC69', canvasHex: '#F8F6F1',
    skyZenith: hexRgb('#829EBD'), skyMid: hexRgb('#E5D4BE'), skyHorizon: hexRgb('#FFBC69'),
    sunColor: hexRgb('#FFD175'), landFar: hexRgb('#9A8C9C'), landMid: hexRgb('#6B5A6E'),
    landNear: hexRgb('#382B3E'), mistColor: hexRgb('#FFE6C4'), beaconColor: hexRgb('#FFCA63'),
    canvasColor: hexRgb('#F8F6F1')
  },
  sunset: {
    id: 'sunset', shortLabel: 'Hoàng hôn', label: 'Hoàng Hôn Rực (Da cam & Tím chiều)',
    desc: 'Chân trời da cam rực rỡ tan vào nền cẩm thạch ấm 4500K',
    orbCss: 'linear-gradient(135deg, #56548A 0%, #FF6B2B 68%, #FFC25E 100%)',
    isNight: 0, duskFactor: 0.84, lightFromRight: true, shadowDx: -25,
    sunPosDesktop: [0.903, 0.56], sunPosMobile: [0.87, 0.813],
    skyZenithHex: '#696F9D', skyMidHex: '#D7A5AB', skyHorizonHex: '#FFCD9E', canvasHex: '#F7F5F3',
    skyZenith: hexRgb('#696F9D'), skyMid: hexRgb('#D7A5AB'), skyHorizon: hexRgb('#FFCD9E'),
    sunColor: hexRgb('#FFC96B'), landFar: hexRgb('#938798'), landMid: hexRgb('#675E72'),
    landNear: hexRgb('#363244'), mistColor: hexRgb('#FFD9BF'), beaconColor: hexRgb('#FFD166'),
    canvasColor: hexRgb('#F7F5F3')
  },
  night: {
    id: 'night', shortLabel: 'Đêm đông', label: 'Đêm Trăng Đông (Lam bạc & Đèn ấm)',
    desc: 'Trời đêm xanh thẫm, ánh trăng bạc & cửa sổ thắp đèn ấm',
    orbCss: 'linear-gradient(135deg, #0B1528 0%, #2C5282 65%, #FFB84D 100%)',
    isNight: 1, duskFactor: 1.0, lightFromRight: true, shadowDx: -14,
    sunPosDesktop: [0.875, 0.77], sunPosMobile: [0.79, 0.85],
    skyZenithHex: '#09142B', skyMidHex: '#203A60', skyHorizonHex: '#476587', canvasHex: '#0A0E17',
    skyZenith: hexRgb('#09142B'), skyMid: hexRgb('#203A60'), skyHorizon: hexRgb('#476587'),
    sunColor: hexRgb('#DCEBFF'), landFar: hexRgb('#182C4C'), landMid: hexRgb('#101F38'),
    landNear: hexRgb('#081020'), mistColor: hexRgb('#223D63'), beaconColor: hexRgb('#FFB84D'),
    canvasColor: hexRgb('#0A0E17')
  }
};

export interface WeatherPresetSpec {
  id: WeatherPresetId;
  shortLabel: string;
  label: string;
  desc: string;
}

export const WEATHER_ORDER: WeatherPresetId[] = ['clear', 'rain', 'snow'];

export const WEATHER_PRESETS: Record<WeatherPresetId, WeatherPresetSpec> = {
  clear: { id: 'clear', shortLabel: 'Quang', label: 'Quang đãng & Tia nắng', desc: 'Bầu trời trong, luồng sáng xiên nhẹ & nắng dịu' },
  rain: { id: 'rain', shortLabel: 'Mưa kính', label: 'Mưa trên vách kính', desc: 'Mưa xiên ngoài trời & giọt nước tỷ lệ 1:1 khúc xạ trên kính' },
  snow: { id: 'snow', shortLabel: 'Tuyết đông', label: 'Tuyết rơi mùa đông', desc: 'Tuyết rơi 3 tầng chiều sâu Bokeh & sương giá mép kính' }
};

export interface LandscapeSpec {
  id: LandscapeId;
  index: number;
  shortLabel: string;
  label: string;
  genreHint: string;
}

export const LANDSCAPE_ORDER: LandscapeId[] = [
  'xianxia', 'scifi', 'gothic', 'winter_town', 'coastal', 'desert', 'minimal'
];

export const LANDSCAPE_PRESETS: Record<LandscapeId, LandscapeSpec> = {
  xianxia: { id: 'xianxia', index: 0, shortLabel: 'Non Nước Lầu Cổ', label: 'Non Nước & Lầu Cổ', genreHint: 'Tiên hiệp · Kiếm hiệp · Cổ sử' },
  scifi: { id: 'scifi', index: 1, shortLabel: 'Đài Hồng Ngạn', label: 'Đài Thiên Văn & Tinh Cầu', genreHint: 'Khoa học viễn tưởng · Vũ trụ' },
  gothic: { id: 'gothic', index: 2, shortLabel: 'Tháp Chuông Cổ', label: 'Tháp Chuông & Phố Sương', genreHint: 'Huyền bí · Trinh thám · Học thuật' },
  winter_town: { id: 'winter_town', index: 3, shortLabel: 'Đồi Thông Tàu Đêm', label: 'Đồi Thông & Tàu Tuyết', genreHint: 'Văn học · Đời thường · Chữa lành' },
  coastal: { id: 'coastal', index: 4, shortLabel: 'Hải Đăng Biển', label: 'Hải Đăng & Bờ Biển', genreHint: 'Hiện thực huyền ảo · Kỳ ảo' },
  desert: { id: 'desert', index: 5, shortLabel: 'Đại Mạc Thành Cổ', label: 'Đại Mạc & Nguyệt Thành', genreHint: 'Sử thi · Sa mạc · Phiêu lưu' },
  minimal: { id: 'minimal', index: 6, shortLabel: 'Tối giản', label: 'Tối Giản (Chỉ Bầu Trời)', genreHint: 'Không vẽ cảnh, chỉ giữ ánh sáng & thời tiết' }
};

export function classifyBookLandscape(book: BookRecord | null): LandscapeId {
  if (!book) return 'scifi';
  const text = `${book.id} ${book.genre} ${book.title}`.toLowerCase();

  if (text.includes('dune') || text.includes('xứ cát') || text.includes('sa mạc')) return 'desert';
  if (
    text.includes('bờ biển') || text.includes('solaris') || text.includes('đại dương') ||
    text.includes('frieren') || text.includes('hiện thực huyền ảo') || text.includes('manga kỳ ảo')
  ) {
    return 'coastal';
  }
  if (
    text.includes('quy-bi') || text.includes('quỷ bí') || text.includes('hơi nước') ||
    text.includes('huyền bí') || text.includes('trinh thám') || text.includes('sherlock') ||
    text.includes('monster') || book.coverStyle === 'scholar-folio' || book.kind === 'pdf'
  ) {
    return 'gothic';
  }
  if (book.coverStyle === 'scifi-astral' || text.includes('viễn tưởng')) return 'scifi';
  if (
    book.coverStyle === 'wuxia-ink' || book.coverStyle === 'classic-thread' ||
    text.includes('tiên hiệp') || text.includes('kiếm hiệp') || text.includes('võ hiệp') ||
    text.includes('kiếm đạo') || text.includes('vagabond') || text.includes('lone-wolf') ||
    text.includes('lịch sử') || text.includes('cổ học')
  ) {
    return 'xianxia';
  }
  return 'winter_town';
}

// Labels and local-time boundaries share one source, including the overnight interval.
export const LIGHTING_TIMES: Record<LightingPresetId, string> = {
  morning: '05:30', noon: '10:00', golden: '15:00', sunset: '17:00', night: '19:00'
};

export function getAutoLightingByClock(date = new Date()): LightingPresetId {
  const minutes = date.getHours() * 60 + date.getMinutes();
  for (let i = LIGHTING_ORDER.length - 1; i >= 0; i--) {
    const id = LIGHTING_ORDER[i];
    const [hour, minute] = LIGHTING_TIMES[id].split(':').map(Number);
    if (minutes >= hour * 60 + minute) return id;
  }
  return 'night';
}
