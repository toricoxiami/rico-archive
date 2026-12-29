'use client'
import {useLang} from './lang'
export default function Feedback({direct=false}){
 const {t,lang}=useLang()
 if(lang==='ko' && !direct)return <a href="/sources#feedback-ko">의견함 ↗</a>
 return <a href="https://docs.google.com/forms/d/e/1FAIpQLSdDzxd898jMJzg15Q9D2j_AkiiroQl519WkLect_yX1yJINCg/viewform" rel="noopener noreferrer" target="_blank" title="Google Forms">{t('意见箱','ご意見','Feedback')} ↗</a>
}
