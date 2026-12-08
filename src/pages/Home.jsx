import Nest from '../components/Nest.jsx'
import NestTypes from '../components/NestTypes.jsx'
import Reveal from '../components/Reveal.jsx'
import RulesNotice from '../components/RulesNotice.jsx'
import { HYPOTHESES, LOGS } from '../data/research.js'
import { SHOP_INFO } from '../data/site.js'

const latest = LOGS[LOGS.length - 1]

export default function Home() {
  return (
    <>
      <article className="sheet hero">
        <h1 className="title">巢．研究所</h1>
        <Nest label="一座由枝條編成的巢，中央長出一株新芽" />
        <div className="label">
          <p className="label-name">NEST</p>
          <p>研究植物、巢穴與人類三者間之共生關係，探討「舒適」是否能作為一種植物生長媒介。</p>
        </div>
        <blockquote className="note">
          <p className="record-id">紀錄 {latest.id}</p>
          <p>{latest.body}</p>
          <p>{latest.verdict}</p>
        </blockquote>
      </article>

      <section className="preface">
        <Reveal>
          <h2>研究員並非海德林的原生種。</h2>
          <p>我們來自星海彼端。在那裡，機器能回答所有問題，畫面每隔幾秒就換一個，沒有人需要等待，也沒有人停下來。效率年年上升，情感年年稀薄。某一天我們發現，已經沒有人說得出「想念」是什麼感覺。</p>
          <p>後來，我們在海德林找到一種植物。它會吸收周遭的情緒，並轉化為以太。</p>
          <p>為了研究它，也為了找回遺失的東西，我們在森都的薰衣草苗圃築了幾座巢。有的給一個人，有的給許多人，有的可以睡覺。</p>
          <p>您只需要坐下來。其餘的，植物會處理。</p>
        </Reveal>
      </section>

      <section className="band">
        <Reveal><NestTypes /></Reveal>
      </section>

      <section className="section">
        <Reveal><RulesNotice /></Reveal>
      </section>

      <section className="hypotheses">
        <Reveal>
          <h2>研究假說</h2>
          <dl>
            {HYPOTHESES.map((h) => (
              <div key={h.id}>
                <dt>{h.id}</dt>
                <dd>{h.text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section className="section">
        <Reveal className="plaque">
          <h2>前往本所</h2>
          <dl>
            {SHOP_INFO.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>
    </>
  )
}
