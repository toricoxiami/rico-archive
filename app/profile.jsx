'use client'
import {useLang} from './lang'
export function Profile({artist:a}){
 const {t}=useLang()
 return <article><small>PROFILE　 /　 RICO SASAKI</small><h1>佐々木李子</h1>
 <p>{t('佐佐木李子 · 日本歌手、声优。小学五年级时获选出演音乐剧《安妮》主角，此后以个人名义及动画、游戏角色名义演唱。她为三角初華配音，在 sumimi 与 Ave Mujica 中展现了同一角色不同的舞台身份。','秋田県出身の歌手・声優。小学5年生でミュージカル『アニー』の主役に選ばれ、ソロとキャラクターの両方で歌う。三角初華役では sumimi と Ave Mujica のステージに立つ。','A singer and voice actor from Akita, Japan, Rico won the lead in Annie in fifth grade. She sings solo and in character, including as Uika Misumi in both sumimi and Ave Mujica.')}</p>
 <p>{a.birth_date}　·　{t('秋田县秋田市','秋田県秋田市','Akita, Japan')}<br/>{t('别名及其他拼写','別名・別表記','Aliases and variants')}　{a.aliases.join(' / ')}</p>
 <p><a href="/sources">{t('资料协力、来源与许可','資料協力・出典・利用条件','Credits, sources & licenses')} →</a></p></article>
}
