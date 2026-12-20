import { profile, work, skills, experience, about } from '../data/facts.js'

const normalize = (text) =>
  text
    .toLowerCase()
    .replaceAll('đ', 'd')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const topics = {
  medpro: 'medpro|med pro|healthcare|hospital|y te|benh vien',
  pakyawkalabaw: 'pakyawkalabaw|pakyaw|logistics|van chuyen',
  bringhacks: 'bringhacks|bring hacks',
  beam: 'beam|webrtc|calling|goi dien',
  hlmart: 'hl mart|hlmart|woocommerce|e commerce|thuong mai dien tu',
  olivia: 'olivia|llm|3d',
}
const summaries = {
  medpro:
    'Trường phụ trách ba ứng dụng đặt lịch khám cho BV Mắt, UMC và UMC2, từ đăng nhập đến thông báo và phát hành.',
  pakyawkalabaw:
    'Ứng dụng điều phối công việc tại Philippines, kết hợp bản đồ trên Flutter, API C# và trang quản trị React.',
  bringhacks:
    'Ứng dụng chia sẻ mẹo và trích dẫn trên iOS và Android, với Firebase và trang quản trị React.',
  beam: 'Ứng dụng gọi thoại và video thời gian thực sử dụng WebRTC và mã gốc trên iOS, Android.',
  hlmart:
    'Ứng dụng mua sắm tích hợp WooCommerce, từ duyệt sản phẩm đến giỏ hàng và thanh toán.',
  olivia:
    'Ứng dụng trò chuyện với nhân vật 3D, tích hợp OpenAI và WebSocket trong Flutter.',
}
export function answer(input, lang = 'en', previous) {
  const q = normalize(input)
  const vi = lang === 'vi'
  const has = (pattern) => new RegExp('(?:^| )(' + pattern + ')(?: |$)').test(q)
  const matches = work.filter(
    (p) => has(topics[p.id]) || (p.id === 'olivia' && !vi && has('ai')),
  )
  const follow = has(
    'it|that|this|its|stack|tech|technologies|demo|video|links?|details|more|role|impact|cong nghe|chi tiet|vai tro|ung dung nay',
  )
  const project = matches[0] || (follow && work.find((p) => p.id === previous))
  const fallback = {
    text: vi
      ? 'Bạn muốn tìm hiểu dự án, kỹ năng hay kinh nghiệm của Trường?'
      : 'I can help with Trường’s projects, skills, experience or contact details. Which would you like to explore?',
  }
  if (has('contact|email|phone|reach|hire|lien he|dien thoai'))
    return { text: profile.email + ' · ' + profile.phone, action: 'contact' }
  if (has('resume|cv|download|tai ve'))
    return {
      text: vi
        ? 'Tải CV Flutter của Trường dưới đây.'
        : 'Here’s Trường’s Flutter résumé.',
      action: 'cv',
    }
  if (
    matches.length > 1 ||
    has(
      'compare|why|how did|how would|explain|recommend|so sanh|tai sao|nhu the nao|phu hop',
    )
  )
    return {
      ...(project
        ? {
            text:
              matches.length > 1
                ? matches
                    .map((p) => p.title + ' · ' + p.tags.join(', '))
                    .join('\n')
                : vi
                  ? summaries[project.id]
                  : project.description,
            ids: matches.length ? matches.map((p) => p.id) : [project.id],
          }
        : fallback),
      ai: true,
    }
  if (project) {
    const text = has('stack|technologies|technology|tech|cong nghe')
      ? project.tags.join(' · ')
      : has('role|vai tro')
        ? project.role
        : vi
          ? summaries[project.id]
          : project.description
    return { text, ids: [project.id] }
  }
  if (has('video|call|calls'))
    return {
      text: vi ? summaries.beam : work.find((p) => p.id === 'beam').description,
      ids: ['beam'],
    }
  if (has('projects?|apps?|portfolio|built|du an|san pham|ung dung'))
    return {
      text: vi
        ? 'Chọn một dự án để xem chi tiết.'
        : 'Choose a project to explore.',
      ids: work.map((p) => p.id),
    }
  if (
    has('skills?|tech|stack|ky nang|flutter|dart|react|ios|android|cong nghe')
  )
    return {
      text:
        (vi ? 'Kỹ năng chính gồm ' : 'Core skills include ') +
        skills
          .slice(0, 7)
          .map((s) => s.label)
          .join(', ') +
        '.',
      action: 'skills',
    }
  if (has('experience|work|history|job|company|kinh nghiem|lam viec'))
    return {
      text:
        (vi
          ? 'Trường có 5 năm kinh nghiệm phát triển ứng dụng.'
          : 'Trường has five years of app development experience.') +
        '\n' +
        experience.map((e) => e.company + ' · ' + e.period).join('\n'),
      action: 'experience',
    }
  if (
    has(
      'about|background|education|hoc|truong|gpa|ielts|who|name|gioi thieu|ten ban|la ai',
    )
  )
    return {
      text: vi
        ? 'Trần Cao Duy Trường là lập trình viên tại TP.HCM, tốt nghiệp ĐH Bách khoa TP.HCM, GPA 3.3/4.0, IELTS 6.5.'
        : profile.name + ' · ' + profile.title + '. ' + about.paragraphs[2],
      action: 'about',
    }
  if (has('hi|hello|hey|chao|help|ask')) return fallback
  return { ...fallback, ai: true }
}

export async function askAI(history, lang, signal) {
  const result = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      lang,
      messages: history
        .slice(-7)
        .map(({ role, text }) => ({ role, content: text.slice(0, 600) })),
    }),
  })
  if (!result.ok) return null
  const data = await result.json()
  return typeof data.text === 'string' ? data.text.trim() : null
}
