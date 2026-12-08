import NestSpecimen from './NestSpecimen.jsx'

export default function App() {
  return (
    <main className="grid min-h-svh place-items-center">
      <article className="sheet">
        <h1 className="title">巢．研究所</h1>
        <NestSpecimen />
        <div className="label">
          <p className="label-name">NEST</p>
          <p>研究植物、巢穴與人類三者間之共生關係，探討「舒適」是否能作為一種植物生長媒介。</p>
          <p className="label-status">本所籌備中，巢穴尚在編織。</p>
        </div>
        <blockquote className="note">
          <p className="note-id">紀錄 042</p>
          <p>研究員發現，某些研究對象會在沒有任何指示的情況下自行尋找巢穴。</p>
          <p>「人類似乎天生具有築巢本能。」</p>
        </blockquote>
      </article>
      <footer className="legal">本網站為 Final Fantasy XIV 玩家 RP 店鋪的非官方網站。</footer>
    </main>
  )
}
