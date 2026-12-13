import type { BayEnvironment } from './bayEnvironment'

/** Art-directed coastal phenology; no claim to forecast a particular tree species. */
export function shoreSeasonStyle(environment: Pick<BayEnvironment,'season'|'month'>) {
  const styles={
    spring:{meadow:'#9da96d',meadowLight:'#b9c57b',groundShade:'#758b73',leafCoverage:.88,leafFall:0,grassHeight:.82,flowerAmount:1,palette:['#c7ca79','#aabd72','#79a17c','#b5bc67']},
    summer:{meadow:'#82966a',meadowLight:'#a5b477',groundShade:'#617d70',leafCoverage:1,leafFall:0,grassHeight:1,flowerAmount:.45,palette:['#849b62','#a4af68','#628c70','#b2b578']},
    autumn:{meadow:'#9d9569',meadowLight:'#c0b080',groundShade:'#827869',leafCoverage:.63,leafFall:.85,grassHeight:.91,flowerAmount:0,palette:['#d6ad5a','#c78652','#b66853','#b9b56c']},
    winter:{meadow:'#929b88',meadowLight:'#b7b5a3',groundShade:'#7a8290',leafCoverage:0,leafFall:0,grassHeight:.58,flowerAmount:0,palette:['#9ca593','#9a967d','#869c99','#b4ac91']},
  }
  const style=styles[environment.season]
  // Autumn progressively exposes the same branch structure; no resampling of trees.
  return {...style,leafCoverage:environment.season==='autumn'?[.84,.63,.26][(environment.month-9+12)%3]:style.leafCoverage}
}
