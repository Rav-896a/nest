import Nest from '../components/Nest.jsx'
import NestTypes from '../components/NestTypes.jsx'
import Reveal from '../components/Reveal.jsx'
import RulesNotice from '../components/RulesNotice.jsx'
import { lines, paragraphs } from '../data/siteText.js'
import useSiteText from '../useSiteText.js'

export default function Home() {
  const text = useSiteText()

  return (
    <>
      <article className="sheet hero">
        <h1 className="title">巢．研究所</h1>
        <Nest label="一座由枝條編成的巢，中央長出一株新芽" />
        {/* 文字讀到之後才顯示，避免先閃過舊文字 */}
        <div className="label" hidden={!text}>
          <p className="label-name">NEST</p>
          <p>{text?.heroLabel}</p>
        </div>
        <blockquote className="note" hidden={!text}>
          <p className="record-id">紀錄 {text?.heroLogNumber}</p>
          <p>{text?.heroLogBody}</p>
          <p>{text?.heroLogVerdict}</p>
        </blockquote>
      </article>

      {text && (
        <>
          <section className="preface">
            <Reveal>
              <h2>{text.prefaceTitle}</h2>
              {paragraphs(text.preface).map((p) => <p key={p}>{p}</p>)}
            </Reveal>
          </section>

          <section className="band">
            <Reveal><NestTypes text={text} /></Reveal>
          </section>

          <section className="section">
            <Reveal><RulesNotice text={text} /></Reveal>
          </section>

          <section className="hypotheses">
            <Reveal>
              <h2>{text.hypothesesTitle}</h2>
              <dl>
                {lines(text.hypotheses).map((h, i) => (
                  <div key={h}>
                    <dt>N-{String(i + 1).padStart(2, '0')}</dt>
                    <dd>{h}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </section>

          <section className="section">
            <Reveal className="plaque">
              <h2>{text.shopTitle}</h2>
              <dl>
                {[['伺服器', text.shopServer], ['地址', text.shopAddress], ['營業時間', text.shopHours]].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className="pre-line">{value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </section>
        </>
      )}
    </>
  )
}
