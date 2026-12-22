import axios from 'axios'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ServerUrl } from '../utils/serverUrl'
import Step3Report from '../components/Step3Report'

const InterviewReport = () => {
  const {id} = useParams()
  const [report, setReport] = useState(null)
  const [error, setError] = useState("")
  useEffect(() => {
    const fetchReport = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/interview/report/"+id,{withCredentials:true})
        if (!result.data || typeof result.data !== "object") throw new Error("Invalid report")
        setReport(result.data)
      } catch {
        setError("Could not load this report. Return to History and try again.")
      }
    }
  fetchReport()
  },[id])
  if(!report){
    return(
          <div className='min-h-screen flex items-center justify-center'>
      <p className='text-gray-500 text-lg' role="status">
        {error || "Loading Report..."}
      </p>
    </div>
    )
  }
  return (
    <Step3Report report={report}/>
  )
}

export default InterviewReport
